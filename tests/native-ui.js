import assert from "node:assert/strict";
import { suite, check } from "./safari.js";

const helloWorld =
  '#include <iostream>\n\n' +
  'int main() {\n' +
  '    std::cout << "Hello, C++ World!" << std::endl;\n' +
  "    return 0;\n" +
  "}\n";


async function hasHorizontalOverflow(page) {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2);
}

async function chooseLesson(page, index) {
  const catalog = page.locator("#catalogToggle");
  if (await catalog.visible() && (await catalog.attribute("aria-expanded")) === "false") {
    await catalog.click();
  }
  await page.locator(".level-item").nth(index).click();
}

async function mockCppRunner(page, resolver) {
  page.mockRun(async payload => {
    const stdout = await resolver(payload);
    return {
        status: "success",
        stdout,
        stderr: "",
        durationMs: 6
      };
  });
}

suite(test => {
  test("locks lessons, unlocks the next lesson, and protects reset", async ({ page }) => {
    await mockCppRunner(page, () => "Hello, C++ World!\n");

    await check(() => page.title(), "cpp-learn");
    await check(() => page.locator(".brand strong").text(), "cpp-learn");
    await check(() => page.locator(".level-item").count(), 24);
    await check(() => page.locator(".level-item:disabled").count(), 23);
    await check(() => page.locator("#resetProgress").enabled(), false);

    await check(() => page.locator(".level-item .lesson-lock").count(), 23);
    await check(() => page.evaluate(() => document.querySelectorAll(".level-item")[2].hasAttribute("title")), false);
    await check(() => page.locator(".level-item").nth(2).attribute("aria-label"), /完成前一章后解锁/);

    await page.locator("#codeEditor").fill(helloWorld);
    await page.locator("#submitTask").click();

    await check(() => page.locator("#consoleOutput").text(), "[本章全部测试通过]", "contains");
    await check(() => page.locator("#consoleOutput").text(), "Unlocked: 2.", "contains");
    await check(() => page.locator("#progressText").text(), "1/24 章");
    await check(() => page.locator(".level-item:disabled").count(), 22);
    await check(() => page.locator(".level-item").nth(1).enabled(), true);
    await check(() => page.locator("#resetProgress").enabled(), true);
    await check(() => page.locator("#nextLesson").visible(), true);
    await check(() => page.locator("#nextLesson").enabled(), true);

    await page.locator("#resetProgress").click();
    await check(() => page.locator("#confirmModal").visible(), true);
    await page.locator("#btnCancelConfirm").click();
    await check(() => page.locator("#confirmModal").visible(), false);
    await check(() => page.locator("#progressText").text(), "1/24 章");

    await page.locator("#resetProgress").click();
    await check(() => page.locator("#confirmModal").visible(), true);
    await page.locator("#btnConfirmAction").click();
    await check(() => page.locator("#progressText").text(), "0/24 章");
    await check(() => page.locator(".level-item:disabled").count(), 23);
    await check(() => page.locator("#resetProgress").enabled(), false);
  });

  test("switches standard cases and restores expected stdin", async ({ page }) => {
    await page.evaluate(() => {
      localStorage.setItem(
        "cpp-learn-progress-v2",
        JSON.stringify({
          completedLessons: 2,
          completedLessonIds: ["1", "2"],
          passedTestCaseIdsByLessonId: {}
        })
      );
    });
    await page.reload();

    await chooseLesson(page, 2);
    await page.clickButton(/刚好 60/);

    await check(() => page.locator("#stdinInput").value(), "60");
    await check(() => page.locator("#testSummary").text(), "0/7 通过");
    await check(() => page.evaluate(() => document.querySelector("#stdinInput").getBoundingClientRect().height >= 72), true);
  });

  test("runs every standard case and unlocks progress through submit", async ({ page }) => {
    const outputByInput = {
      "60": "pass\n",
      "59": "fail\n",
      "0": "fail\n",
      "100": "pass\n",
      "-1": "invalid\n",
      "101": "invalid\n",
      "abc": "invalid\n"
    };
    await mockCppRunner(page, (payload) => outputByInput[String(payload.stdin || "").trim()] || "");
    await page.evaluate(() => {
      localStorage.setItem(
        "cpp-learn-progress-v2",
        JSON.stringify({
          completedLessons: 2,
          completedLessonIds: ["1", "2"],
          passedTestCaseIdsByLessonId: {}
        })
      );
    });
    await page.reload();

    await chooseLesson(page, 2);
    const answerCode = await page.evaluate(() => window.CPP_LESSONS[2].answerCode);
    await page.locator("#codeEditor").fill(answerCode);
    await page.locator("#submitTask").click();

    await check(() => page.locator("#consoleOutput").text(), "[全测完成: 本次 7/7 通过", "contains");
    await check(() => page.locator("#consoleOutput").text(), "Unlocked: 4.", "contains");
    await check(() => page.locator("#progressText").text(), "3/24 章");
    await check(async () =>
        page.evaluate(() => {
          const state = JSON.parse(localStorage.getItem("cpp-learn-progress-v2") || "{}");
          return {
            completedLessons: state.completedLessons,
            passedCount: state.passedTestCaseIdsByLessonId?.["3"]?.length || 0
          };
        })
      , { completedLessons: 3, passedCount: 7 });
  });

  test("saves code drafts while keeping stdin runtime-only", async ({ page }) => {
    await check(() => page.locator("#resetProgress").enabled(), false);

    await page.locator("#stdinInput").fill("Only runtime input");
    await check(() => page.locator("#resetProgress").enabled(), false);
    assert.equal(await page.evaluate(() => localStorage.getItem("cpp-learn-stdin-v2")), null);

    const draft = `${helloWorld}\n// draft line\n`;
    await page.locator("#codeEditor").fill(draft);
    await check(() => page.locator("#resetProgress").enabled(), true);
    await check(() => page.evaluate(() => JSON.parse(localStorage.getItem("cpp-learn-drafts-v3"))?.drafts?.["1"]), draft);

    await page.reload();
    await check(() => page.locator("#codeEditor").value(), draft);
    await check(() => page.locator("#stdinInput").value(), "");
    assert.equal(await page.evaluate(() => localStorage.getItem("cpp-learn-stdin-v2")), null);

    await page.locator("#resetProgress").click();
    await check(() => page.locator("#confirmModal").visible(), true);
    await page.locator("#btnConfirmAction").click();

    await check(() => page.locator("#codeEditor").value(), /TODO: 输出 Hello, C\+\+ World!/);
    await check(() => page.locator("#resetProgress").enabled(), false);
    await check(() => page.evaluate(() => JSON.parse(localStorage.getItem("cpp-learn-drafts-v3"))?.drafts), {});
  });

  test("keeps prior progress and makes the replaced exercise draft downloadable", async ({ page }) => {
    const oldDraft = "// old sizeof exercise";
    await page.evaluate(source => {
      localStorage.setItem("cpp-learn-progress-v2", JSON.stringify({
        completedLessons: 2,
        completedLessonIds: ["1", "2"],
        passedTestCaseIdsByLessonId: { 2: ["default"] }
      }));
      localStorage.setItem("cpp-learn-drafts-v2", JSON.stringify({ drafts: { 2: source } }));
      localStorage.setItem("cpp-learn-last-lesson", "2");
    }, oldDraft);
    await page.reload();

    await check(() => page.locator("#progressText").text(), "2/24 章");
    await check(() => page.locator("#testSummary").text(), "0/3 通过");
    await check(() => page.locator("#codeEditor").value(), /double price = 0\.0/);
    await check(() => page.locator("#draftStatus").text(), "本章有旧版草稿，可下载找回。");
    await check(() => page.evaluate(() => {
      const lesson = window.CPP_LESSONS[1];
      return draftStore.status(lesson, document.querySelector("#codeEditor").value).sources[1];
    }), oldDraft);

    const newDraft = "// new purchase exercise";
    await page.locator("#codeEditor").fill(newDraft);
    await check(() => page.evaluate(() =>
      JSON.parse(localStorage.getItem("cpp-learn-drafts-v3"))?.drafts
    ), { 2: oldDraft, "course2:2": newDraft });
    await page.reload();
    await check(() => page.locator("#codeEditor").value(), newDraft);
    await check(() => page.locator("#draftStatus").text(), "本章有旧版草稿，可下载找回。");
  });

  test("sends standard input to the runner and supports focus mode", async ({ page }) => {
    const runRequests = [];
    await mockCppRunner(page, (payload) => {
      runRequests.push(payload);
      return `stdin:${payload.stdin}`;
    });

    await page.locator("#codeEditor").fill(helloWorld);
    await page.locator("#stdinInput").fill("Alice\n18");
    await page.locator("#runCode").click();

    await check(() => page.locator("#consoleOutput").text(), "stdin:Alice\n18", "contains");
    assert.deepEqual(runRequests.at(-1).stdin, "Alice\n18");

    await page.locator("#focusCode").click();
    await check(() => page.locator("#focusStdinInput").value(), "Alice\n18");
    await page.locator("#focusStdinInput").fill("Bob\n19");
    await page.locator("#focusRun").click();
    await check(() => page.locator("#focusOutput").text(), "stdin:Bob\n19", "contains");
    assert.deepEqual(runRequests.at(-1).stdin, "Bob\n19");
    await page.locator("#closeFocus").click();
    await check(() => page.locator("#stdinInput").value(), "Bob\n19");
  });

  test("keeps both drafts when two pages edit the same chapter", async ({ page }) => {
    await page.evaluate(() => {
      const frame = document.createElement("iframe");
      frame.id = "draftTab";
      frame.hidden = true;
      frame.src = "./";
      document.body.append(frame);
    });
    await check(() => page.evaluate(() =>
      Boolean(document.querySelector("#draftTab").contentDocument.querySelector(".level-item"))), true);
    const first = helloWorld + "\n// saved first";
    await page.locator("#codeEditor").fill(first);
    await check(() => page.evaluate(() =>
      JSON.parse(localStorage.getItem("cpp-learn-drafts-v3"))?.drafts?.["1"]), first);
    const second = helloWorld + "\n// edited from stale page";
    await page.evaluate(source => {
      const frame = document.querySelector("#draftTab");
      const editor = frame.contentDocument.querySelector("#codeEditor");
      editor.value = source;
      editor.dispatchEvent(new frame.contentWindow.Event("input", { bubbles: true }));
    }, second);
    await check(() => page.evaluate(() => {
      const saved = JSON.parse(localStorage.getItem("cpp-learn-drafts-v3"));
      return [saved.drafts["1"], ...Object.values(saved.copies?.["1"] ?? {})];
    }), [first, second]);
    await page.evaluate(() => document.querySelector("#draftTab").remove());
  });

  test("core UI panels open without layout overflow", async ({ page }) => {
    await check(() => hasHorizontalOverflow(page), false);
    await check(() => page.evaluate(() => {
      const task = document.querySelector(".lesson-task");
      const editor = document.querySelector("#codeEditor");
      return task.getBoundingClientRect().top < innerHeight &&
        editor.getBoundingClientRect().top < innerHeight &&
        task.compareDocumentPosition(document.querySelector(".lesson-guide")) === Node.DOCUMENT_POSITION_FOLLOWING;
    }), true);
    await check(() => page.evaluate(() => {
      const run = document.querySelector("#runCode").getBoundingClientRect();
      return run.width > 0 && run.right <= document.documentElement.clientWidth;
    }), true);

    const editorStylesMatch = (editorId, highlightId) => page.evaluate((editor, highlight) => {
      const textarea = getComputedStyle(document.getElementById(editor));
      const visible = getComputedStyle(document.getElementById(highlight));
      return ["fontFamily", "fontSize", "lineHeight", "padding", "whiteSpace"].every(key => textarea[key] === visible[key]);
    }, editorId, highlightId);
    await check(() => editorStylesMatch("codeEditor", "editorHighlight"), true);

    await page.locator("#showAnswer").click();
    await check(() => page.locator("#answerDrawer").attribute("class"), /is-open/);
    await check(() => hasHorizontalOverflow(page), false);
    await page.locator("#closeAnswer").click();
    await check(() => page.locator("#answerDrawer").attribute("class"), /is-open/, "notMatch");

    await page.locator("#focusCode").click();
    await check(() => page.evaluate(() => document.querySelector("#focusModal").matches(":modal")), true);
    await check(() => hasHorizontalOverflow(page), false);
    await check(() => editorStylesMatch("codeEditor", "editorHighlight"), true);
    await page.locator("#closeFocus").click();
    await check(() => page.evaluate(() => document.querySelector("#focusModal").matches(":modal")), false);
  });

  test("locates a compiler error and replays a failed case with unchanged source", async ({ page }) => {
    page.mockRun(() => ({
      status: "compile-error",
      stdout: "",
      stderr: "/tmp/main.cpp:4:5: error: expected ';'",
      durationMs: 4
    }));
    await page.locator("#codeEditor").fill(helloWorld);
    await page.locator("#runCode").click();
    await check(() => page.locator("#locateError").text(), "定位第 4 行");
    await page.locator("#locateError").click();
    await check(() => page.evaluate(() => {
      const editor = document.activeElement;
      return editor.id === "codeEditor" && editor.value.slice(editor.selectionStart, editor.selectionEnd).trim().startsWith("std::cout");
    }), true);

    await mockCppRunner(page, () => "wrong\n");
    await page.locator("#submitTask").click();
    await check(() => page.locator("#retryCase").visible(), true);
    await mockCppRunner(page, () => "Hello, C++ World!\n");
    await page.locator("#retryCase").click();
    await check(() => page.locator("#consoleOutput").text(), "[测试用例通过", "contains");
    await check(() => page.locator("#codeEditor").value(), helloWorld);
    await check(() => page.locator("#progressText").text(), "0/24 章");
  });

  test("uses a 14px caret and preserves selection when switching editors", async ({ page }) => {
    await page.locator("#codeEditor").fill(helloWorld);
    await page.evaluate(() => {
      const editor = document.querySelector("#codeEditor");
      editor.focus();
      editor.setSelectionRange(7, 7);
    });
    await check(() => page.evaluate(() => {
      const editor = document.querySelector("#codeEditor");
      const caret = editor.parentElement.querySelector(".editor-caret");
      return !caret.hidden && caret.getBoundingClientRect().height === 14;
    }), true);

    await page.evaluate(() => {
      const editor = document.querySelector("#codeEditor");
      window.normalEditor = editor;
      editor.setSelectionRange(4, 8, "backward");
    });
    await page.locator("#focusCode").click();
    await check(() => page.evaluate(() => {
      const editor = document.querySelector("#focusModal:modal #codeEditor");
      return [editor === window.normalEditor, editor.selectionStart, editor.selectionEnd, editor.selectionDirection,
        editor.parentElement.querySelector(".editor-caret").hidden];
    }), [true, 4, 8, "backward", true]);

    await page.evaluate(() => {
      const editor = document.querySelector("#codeEditor");
      editor.setSelectionRange(editor.value.length, editor.value.length);
      document.execCommand("insertText", false, "// edited in focus");
    });
    await page.locator("#closeFocus").click();
    await page.evaluate(() => {
      document.querySelector("#codeEditor").focus();
      document.execCommand("undo");
    });
    await check(() => page.locator("#codeEditor").value(), helloWorld);
  });

  test("only the current submission can unlock the next lesson", async ({ page }) => {
    await page.evaluate(() => localStorage.setItem("cpp-learn-progress-v2", JSON.stringify({
      completedLessons: 0,
      passedTestCaseIdsByLessonId: { "1": ["default"] }
    })));
    await page.reload();
    await mockCppRunner(page, () => "wrong output\n");
    await page.locator("#submitTask").click();
    await check(() => page.locator("#consoleOutput").text(), "本次 0/1 通过", "contains");
    await check(() => page.locator("#progressText").text(), "0/24 章");
    await check(() => page.locator(".level-item").nth(1).enabled(), false);
  });

  test("ignores unfinished submissions after changing lesson", async ({ page }) => {
    await page.evaluate(() => localStorage.setItem("cpp-learn-progress-v2", JSON.stringify({ completedLessons: 1 })));
    await page.reload();

    let received = false;
    let finishRun;
    const result = new Promise(resolve => { finishRun = resolve; });
    await mockCppRunner(page, () => { received = true; return result; });
    try {
      await page.locator("#submitTask").click();
      await check(() => received, true);
      await chooseLesson(page, 1);
      await check(() => page.locator("#submitTask").enabled(), true);
    } finally {
      finishRun("Hello, C++ World!\n");
    }
    await check(() => page.locator("#progressText").text(), "1/24 章");
    await check(() => page.locator("#lessonArticle h1").text(), /^2\. 变量、类型与输入/);
  });

  test("another tab can reset progress while a submission is running", async ({ page }) => {
    await page.evaluate(() => localStorage.setItem("cpp-learn-progress-v2", JSON.stringify({ completedLessons: 1 })));
    await page.reload();
    await page.locator("#codeEditor").fill(helloWorld);
    await page.evaluate(() => {
      const frame = document.createElement("iframe");
      frame.id = "resetTab";
      frame.hidden = true;
      frame.src = "./";
      document.body.append(frame);
    });
    await check(() => page.evaluate(() => {
      const doc = document.querySelector("#resetTab").contentDocument;
      return doc.querySelector(".level-item.is-active") !== null &&
        doc.querySelector("#progressText")?.textContent === "1/24 章" &&
        doc.querySelector("#resetProgress")?.disabled === false;
    }), true);

    let reply;
    await mockCppRunner(page, () => new Promise(resolve => { reply = resolve; }));
    try {
      await page.locator("#submitTask").click();
      await check(() => typeof reply, "function");
      const didReset = await page.evaluate(() => {
        const other = document.querySelector("#resetTab").contentWindow;
        other.document.querySelector("#resetProgress").click();
        other.document.querySelector("#btnConfirmAction").click();
        return Boolean(other.localStorage.getItem("cpp-learn-reset-v3"));
      });
      assert.equal(didReset, true);
      reply("Hello, C++ World!\n");
      await check(() => page.locator("#progressText").text(), "0/24 章");
      await check(() => page.evaluate(() => document.querySelector("#testSummary").textContent), "0/1 通过");
      await page.reload();
      await check(() => page.locator("#codeEditor").value(), /TODO: 输出 Hello, C\+\+ World!/);
    } finally {
      reply?.("Hello, C++ World!\n");
    }
  });

  test("uses the local compiler when the runner is not mocked", async ({ page }) => {
    await page.locator("#codeEditor").fill(helloWorld);
    await page.locator("#runCode").click();
    await check(() => page.locator("#consoleOutput").text(), "[测试用例通过: 默认样例]", "contains", 15_000);
  });
});
