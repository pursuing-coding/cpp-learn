import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";

const context = { window: {} };
vm.runInNewContext(readFileSync(new URL("../public/course-data.js", import.meta.url), "utf8"), context);
const lessons = context.window.CPP_LESSONS;
const compiler = [process.env.CXX, "g++", "clang++"].filter(Boolean).find((candidate) =>
  spawnSync(candidate, ["--version"], { encoding: "utf8", timeout: 8_000 }).status === 0
);
assert.ok(compiler, "需要支持 C++17 的 g++ 或 clang++，也可以通过 CXX 指定编译器。");

const normalize = (output) => output.replace(/\r\n/g, "\n").trim();
const work = mkdtempSync(join(tmpdir(), "cpp-course-solutions-"));
const source = join(work, "main.cpp");
const executable = join(work, process.platform === "win32" ? "lesson.exe" : "lesson");
let passed = 0;

function compile(code, label) {
  writeFileSync(source, code);
  const compiled = spawnSync(compiler, ["-std=c++17", source, "-o", executable], {
    encoding: "utf8",
    timeout: 15_000
  });
  assert.equal(compiled.status, 0, `${label} 编译失败。\n${compiled.stderr || compiled.error}`);
}

try {
  for (const lesson of lessons) {
    const chapter = `第 ${lesson.id} 章`;
    compile(lesson.starterCode, `${chapter}起始代码`);
    const first = lesson.testCases[0];
    const baseline = spawnSync(executable, [], { input: first.stdin, encoding: "utf8", timeout: 5_000 });
    assert.equal(baseline.status, 0, `${chapter}起始代码无法跑完首个样例。`);
    assert.notEqual(normalize(baseline.stdout), normalize(first.expectedOutput), `${chapter}起始代码已经通过首个用例。`);

    compile(lesson.answerCode, `${chapter}参考答案`);
    for (const sample of lesson.testCases) {
      const result = spawnSync(executable, [], { input: sample.stdin, encoding: "utf8", timeout: 5_000 });
      const label = `${chapter} · ${sample.title}`;
      assert.equal(result.status, 0, `${label} 运行失败。\n${result.stderr || result.error}`);
      assert.equal(normalize(result.stdout), normalize(sample.expectedOutput), label);
      passed += 1;
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(`${lessons.length} 章 · ${passed} 个用例通过本机编译与运行`);
