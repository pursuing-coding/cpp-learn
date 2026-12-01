import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { extname, isAbsolute, join, relative, resolve } from "node:path";
import { tmpdir } from "node:os";

const port = Number(process.env.PORT || 4173);
const host = "127.0.0.1";
const publicDir = resolve("public");
const maxCodeLength = 30_000;
const maxOutputLength = 20_000;
const compilerProbeTimeoutMs = 8_000;
const compileTimeoutMs = 8_000;
const runTimeoutMs = 5_000;

const mimeTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml; charset=utf-8"],
  [".png", "image/png"],
  [".ico", "image/x-icon"]
]);

let compilerStatusPromise;

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

function sendText(response, statusCode, text, contentType = "text/plain; charset=utf-8") {
  response.writeHead(statusCode, {
    "Content-Type": contentType,
    "Cache-Control": "no-store"
  });
  response.end(text);
}

function readBody(request) {
  return new Promise((resolveBody, rejectBody) => {
    let body = "";
    request.setEncoding("utf8");
    const readChunk = (chunk) => {
      if (body.length + chunk.length > 96_000) {
        request.off("data", readChunk);
        rejectBody(new RangeError("请求内容过大。"));
        return;
      }
      body += chunk;
    };
    request.on("data", readChunk);
    request.on("end", () => resolveBody(body));
    request.on("error", rejectBody);
  });
}

function runCommand(command, args, options = {}) {
  return new Promise((resolveRun) => {
    const { signal } = options;
    if (signal?.aborted) {
      resolveRun({ ok: false, stdout: "", stderr: "" });
      return;
    }
    const child = spawn(command, args, {
      cwd: options.cwd,
      shell: false,
      windowsHide: true,
      stdio: ["pipe", "pipe", "pipe"]
    });

    let stdout = "";
    let stderr = "";
    let didTimeOut = false;
    let outputLimitReached = false;
    const abort = () => child.kill("SIGKILL");
    signal?.addEventListener("abort", abort, { once: true });
    const timer = setTimeout(() => {
      didTimeOut = true;
      child.kill("SIGKILL");
    }, options.timeoutMs || runTimeoutMs);

    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    function collectOutput(previous, chunk) {
      if (previous.length + chunk.length > maxOutputLength) {
        outputLimitReached = true;
        child.kill("SIGKILL");
      }
      return previous + chunk.slice(0, maxOutputLength - previous.length);
    }
    child.stdout.on("data", (chunk) => { stdout = collectOutput(stdout, chunk); });
    child.stderr.on("data", (chunk) => { stderr = collectOutput(stderr, chunk); });
    child.on("error", (error) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      resolveRun({ ok: false, missingCommand: error.code === "ENOENT", error, stdout, stderr });
    });
    child.on("close", (code, exitSignal) => {
      clearTimeout(timer);
      signal?.removeEventListener("abort", abort);
      const diagnostic = outputLimitReached
        ? `输出超过 ${maxOutputLength} 字符限制，已停止。`
        : exitSignal && !didTimeOut ? `进程因 ${exitSignal} 退出。` : "";
      resolveRun({
        ok: code === 0 && !didTimeOut && !outputLimitReached,
        code,
        didTimeOut,
        stdout,
        stderr: [stderr, diagnostic].filter(Boolean).join("\n")
      });
    });

    // An exercise may exit before consuming stdin. Use the exit status to report its result.
    child.stdin.on("error", () => {});
    child.stdin.end(options.stdin);
  });
}

function uniqueCompilerCandidates() {
  const candidates = [process.env.CXX, "g++", "clang++"].filter(Boolean);
  return Array.from(new Set(candidates));
}

async function getCompilerStatus() {
  if (!compilerStatusPromise) {
    compilerStatusPromise = (async () => {
      for (const command of uniqueCompilerCandidates()) {
        const result = await runCommand(command, ["--version"], { timeoutMs: compilerProbeTimeoutMs });
        if (result.ok) {
          return {
            available: true,
            command,
            version: [result.stdout, result.stderr].filter(Boolean).join("\n").trim().split("\n")[0],
            message: `本地 C++ 编译器可用：${command}`
          };
        }
      }

      // Share an in-flight probe, but let the next request retry a transient failure.
      compilerStatusPromise = undefined;
      return {
        available: false,
        demoMode: true,
        message: "未找到 g++ 或 clang++，已启用有限教学预览。"
      };
    })();
  }

  return compilerStatusPromise;
}

function decodeCString(value) {
  return value
    .replaceAll('\\"', '"')
    .replaceAll("\\n", "\n")
    .replaceAll("\\t", "\t")
    .replaceAll("\\r", "\r")
    .replaceAll("\\\\", "\\");
}

function splitStreamParts(expression) {
  const parts = [];
  let current = "";
  let quote = "";
  let escaping = false;

  for (let index = 0; index < expression.length; index += 1) {
    const char = expression[index];
    const next = expression[index + 1];

    if (escaping) {
      current += char;
      escaping = false;
      continue;
    }

    if (char === "\\") {
      current += char;
      escaping = true;
      continue;
    }

    if ((char === '"' || char === "'") && !quote) {
      quote = char;
      current += char;
      continue;
    }

    if (char === quote) {
      quote = "";
      current += char;
      continue;
    }

    if (char === "<" && next === "<" && !quote) {
      parts.push(current.trim());
      current = "";
      index += 1;
      continue;
    }

    current += char;
  }

  parts.push(current.trim());
  return parts.filter(Boolean);
}

function buildPreviewVariables(code) {
  const variables = new Map();
  const assignmentPattern =
    /\b(?:std::string|string|int|long|double|float|bool|char)\s+([A-Za-z_]\w*)\s*=\s*([^;]+);/g;
  let match;

  while ((match = assignmentPattern.exec(code)) !== null) {
    const [, name, rawValue] = match;
    const value = rawValue.trim();

    if (/^"(?:\\.|[^"\\])*"$/.test(value)) {
      variables.set(name, decodeCString(value.slice(1, -1)));
    } else if (/^'(?:\\.|[^'\\])'$/.test(value)) {
      variables.set(name, decodeCString(value.slice(1, -1)));
    } else if (/^(true|false)$/.test(value)) {
      variables.set(name, value);
    } else if (/^-?\d+(?:\.\d+)?[fFlLuU]*$/.test(value)) {
      variables.set(name, value.replace(/[fFlLuU]+$/, ""));
    }
  }

  return variables;
}

function evaluateStreamExpression(expression, variables) {
  const output = [];

  for (const rawPart of splitStreamParts(expression)) {
    const part = rawPart.trim();
    if (!part || part === "std::flush") continue;
    if (part === "std::endl") {
      output.push("\n");
    } else if (part === "'\\n'" || part === '"\\n"') {
      output.push("\n");
    } else if (/^"(?:\\.|[^"\\])*"$/.test(part)) {
      output.push(decodeCString(part.slice(1, -1)));
    } else if (/^'(?:\\.|[^'\\])'$/.test(part)) {
      output.push(decodeCString(part.slice(1, -1)));
    } else if (variables.has(part)) {
      output.push(variables.get(part));
    } else if (/^-?\d+(?:\.\d+)?[fFlLuU]*$/.test(part) || /^(true|false)$/.test(part)) {
      output.push(part.replace(/[fFlLuU]+$/, ""));
    } else {
      return null;
    }
  }

  return output.join("");
}

function runTeachingPreview(code) {
  const variables = buildPreviewVariables(code);
  const coutPattern = /\bstd::cout\s*<<([\s\S]*?);/g;
  const outputParts = [];
  let match;

  while ((match = coutPattern.exec(code)) !== null) {
    const output = evaluateStreamExpression(match[1], variables);
    if (output !== null) outputParts.push(output);
  }

  if (outputParts.length > 0) {
    return {
      status: "learning-preview",
      stdout: outputParts.join(""),
      stderr: "Teaching preview: local C++ compiler unavailable.",
      durationMs: 0
    };
  }

  return {
    status: "preview-limited",
    stdout: "",
    stderr: 'Teaching preview: supports simple std::cout << "text" statements.',
    durationMs: 0
  };
}

async function handleRun(request, response) {
  if (request.headers["content-type"]?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
    sendJson(response, 415, { status: "error", stderr: "请发送 application/json 请求。" });
    return;
  }

  let payload;
  try {
    payload = JSON.parse(await readBody(request));
  } catch (error) {
    const tooLarge = error instanceof RangeError;
    sendJson(response, tooLarge ? 413 : 400, {
      status: "error", stdout: "", stderr: tooLarge ? error.message : "请求格式不是有效的 JSON。", durationMs: 0
    });
    return;
  }

  const code = typeof payload?.code === "string" ? payload.code : "";
  const stdin = typeof payload?.stdin === "string" ? payload.stdin : "";

  if (!code.trim()) {
    sendJson(response, 400, { status: "error", stdout: "", stderr: "No code submitted.", durationMs: 0 });
    return;
  }
  if (code.length > maxCodeLength) {
    sendJson(response, 400, {
      status: "error",
      stdout: "",
      stderr: `Code exceeds the ${maxCodeLength} character limit.`,
      durationMs: 0
    });
    return;
  }

  const controller = new AbortController();
  const { signal } = controller;
  const disconnect = () => {
    if (!response.writableEnded) controller.abort();
  };
  response.once("close", disconnect);
  if (response.destroyed) disconnect();
  const workDir = join(tmpdir(), `cpp-learn-${randomUUID()}`);
  const sourceFile = join(workDir, "main.cpp");
  const executableFile = join(workDir, process.platform === "win32" ? "main.exe" : "main");
  const startTime = Date.now();

  try {
    const compiler = await getCompilerStatus();
    if (signal.aborted) return;
    if (!compiler.available) {
      sendJson(response, 200, runTeachingPreview(code));
      return;
    }
    await mkdir(workDir, { recursive: true });
    await writeFile(sourceFile, code, "utf8");

    const compile = await runCommand(
      compiler.command,
      ["-std=c++17", "-pthread", "-O2", sourceFile, "-o", executableFile],
      { cwd: workDir, timeoutMs: compileTimeoutMs, signal }
    );
    if (signal.aborted) return;

    if (!compile.ok) {
      sendJson(response, 200, {
        status: compile.didTimeOut ? "compile-timeout" : "compile-error",
        stdout: "",
        stderr: compile.didTimeOut
          ? `${compile.stderr}\n编译超过 ${compileTimeoutMs / 1000} 秒，已停止。`
          : compile.stderr || compile.stdout || "Compilation failed.",
        durationMs: Date.now() - startTime
      });
      return;
    }

    const result = await runCommand(executableFile, [], {
      cwd: workDir,
      stdin,
      timeoutMs: runTimeoutMs,
      signal
    });
    if (signal.aborted) return;

    sendJson(response, 200, {
      status: result.didTimeOut ? "timeout" : result.ok ? "success" : "runtime-error",
      stdout: result.stdout,
      stderr: result.didTimeOut
        ? `${result.stderr}\n程序运行超过 ${runTimeoutMs / 1000} 秒，已停止。`
        : result.stderr,
      exitCode: result.code,
      durationMs: Date.now() - startTime
    });
  } catch (error) {
    if (signal.aborted) return;
    sendJson(response, 500, {
      status: "server-error",
      stdout: "",
      stderr: `运行服务出错：${error.message}`,
      durationMs: Date.now() - startTime
    });
  } finally {
    response.removeListener("close", disconnect);
    await rm(workDir, { recursive: true, force: true });
  }
}

async function serveStatic(request, response) {
  const requestUrl = new URL(request.url, `http://${request.headers.host}`);
  let rawPath;
  try {
    rawPath = decodeURIComponent(requestUrl.pathname === "/" ? "/index.html" : requestUrl.pathname);
  } catch {
    sendText(response, 400, "Bad request");
    return;
  }

  const filePath = resolve(publicDir, rawPath.replace(/^\/+/, ""));
  const relativePath = relative(publicDir, filePath);
  const isInsidePublicDir =
    relativePath && !relativePath.startsWith("..") && !isAbsolute(relativePath);

  if (!isInsidePublicDir || !existsSync(filePath)) {
    sendText(response, 404, "Not found");
    return;
  }

  try {
    const content = await readFile(filePath);
    const contentType = mimeTypes.get(extname(filePath)) || "application/octet-stream";
    response.writeHead(200, {
      "Content-Type": contentType,
      "Cache-Control": "no-cache"
    });
    response.end(content);
  } catch {
    sendText(response, 500, "Unable to read file.");
  }
}

function acceptsLocalRun(request) {
  const hosts = request.headersDistinct.host;
  if (hosts?.length !== 1) return false;
  const authority = hosts[0].toLowerCase();
  const port = request.socket.localPort;
  const localHosts = ["localhost", "127.0.0.1"];
  if (!localHosts.some(name => authority === `${name}:${port}` || (port === 80 && authority === name))) {
    return false;
  }
  const origins = request.headersDistinct.origin;
  const expectedOrigin = "http://" + authority.replace(/:80$/, "");
  return !origins || (origins.length === 1 && origins[0] === expectedOrigin);
}

const server = createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://127.0.0.1");
    if (request.method === "GET" && pathname === "/api/health") {
      sendJson(response, 200, await getCompilerStatus());
      return;
    }
    if (request.method === "POST" && pathname === "/api/run") {
      if (!acceptsLocalRun(request)) {
        sendJson(response, 403, { status: "error", stdout: "", stderr: "请从本地课程页面运行代码。", durationMs: 0 });
        return;
      }
      await handleRun(request, response);
      return;
    }
    if (request.method === "GET") {
      await serveStatic(request, response);
      return;
    }
    sendText(response, 405, "Method not allowed");
  } catch {
    sendText(response, 500, "Internal server error");
  }
});

server.listen(port, host, () => {
  console.log(`cpp-learn is running at http://${host}:${server.address().port}`);
});
