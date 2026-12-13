import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");
const publicDir = path.join(rootDir, "public");
const courseDataPath = path.join(publicDir, "course-data.js");
const indexPath = path.join(publicDir, "index.html");
const requiredFields = [
  "id",
  "title",
  "difficulty",
  "estimatedMinutes",
  "goals",
  "hint",
  "testCases",
  "tutorial",
  "starterCode",
  "answerCode"
];

if (!fs.existsSync(indexPath)) {
  throw new Error("public/index.html is missing.");
}

if (!fs.existsSync(courseDataPath)) {
  throw new Error("public/course-data.js is missing.");
}

const indexHtml = fs.readFileSync(indexPath, "utf8");
for (const asset of ["./styles.css", "./course-data.js", "./drafts.js", "./editor-caret.js", "./project-kit.js", "./app.js"]) {
  if (!indexHtml.includes(asset)) {
    throw new Error(`public/index.html does not reference ${asset}.`);
  }
}

const context = { window: {} };
vm.createContext(context);
vm.runInContext(fs.readFileSync(courseDataPath, "utf8"), context, { filename: "course-data.js" });

const lessons = context.window.CPP_LESSONS;
if (!Array.isArray(lessons)) {
  throw new Error("CPP_LESSONS must be an array.");
}
if (lessons.length !== 24) {
  throw new Error(`Expected 24 lessons, found ${lessons.length}.`);
}

const seenIds = new Set();
const seenThinkQuestions = new Set();
let totalTestCases = 0;

lessons.forEach((lesson, index) => {
  const missing = requiredFields.filter((field) => !(field in lesson));
  if (missing.length > 0) {
    throw new Error(`Lesson ${index + 1} missing fields: ${missing.join(", ")}.`);
  }

  if (seenIds.has(lesson.id)) {
    throw new Error(`Duplicate lesson id: ${lesson.id}.`);
  }
  seenIds.add(lesson.id);

  if (lesson.id !== index + 1) {
    throw new Error(`Lesson ${index + 1} has non-sequential id ${lesson.id}.`);
  }
  if (!["基础", "进阶", "挑战"].includes(lesson.difficulty)) {
    throw new Error(`Lesson ${lesson.id} has invalid difficulty: ${lesson.difficulty}.`);
  }
  if (!Array.isArray(lesson.goals) || lesson.goals.length < 3) {
    throw new Error(`Lesson ${lesson.id} needs at least three goals.`);
  }
  if (String(lesson.tutorial || "").length < 150) {
    throw new Error(`Lesson ${lesson.id} tutorial is too short.`);
  }
  if (lesson.tutorial.match(/^### 实战挑战\s*$/gm)?.length !== 1) {
    throw new Error(`Lesson ${lesson.id} must have one task for the practice panel.`);
  }
  const [guidePart] = lesson.tutorial.split(/^### 实战挑战\s*$/m);
  if (!/^\|.+\|$/m.test(guidePart)) {
    throw new Error(`Lesson ${lesson.id} guide should include a structured markdown table.`);
  }
  if (!/^>\s*\[!(?:WARN|TIP)\]/m.test(guidePart)) {
    throw new Error(`Lesson ${lesson.id} guide should include a callout box.`);
  }
  if (!lesson.think || !String(lesson.think.question || "").trim() || !String(lesson.think.answer || "").trim()) {
    throw new Error(`Lesson ${lesson.id} should include a non-empty think-first prompt.`);
  }
  if (seenThinkQuestions.has(lesson.think.question)) {
    throw new Error(`Lesson ${lesson.id} has duplicate think prompt.`);
  }
  seenThinkQuestions.add(lesson.think.question);
  if (!String(lesson.starterCode || "").includes("int main")) {
    throw new Error(`Lesson ${lesson.id} starterCode must include int main.`);
  }
  if (!String(lesson.answerCode || "").includes("int main")) {
    throw new Error(`Lesson ${lesson.id} answerCode must include int main.`);
  }

  if (!Array.isArray(lesson.testCases) || lesson.testCases.length === 0) {
    throw new Error(`Lesson ${lesson.id} needs at least one test case.`);
  }
  const testCases = lesson.testCases;

  const seenCases = new Set();
  testCases.forEach((testCase, testIndex) => {
    for (const field of ["id", "title", "stdin", "expectedOutput"]) {
      if (typeof testCase[field] !== "string") {
        throw new Error(`Lesson ${lesson.id} test case ${testIndex + 1} needs a string for ${field}.`);
      }
    }
    if (!String(testCase.id).trim() || !String(testCase.title).trim()) {
      throw new Error(`Lesson ${lesson.id} test case ${testIndex + 1} has empty id/title.`);
    }
    if (seenCases.has(testCase.id)) {
      throw new Error(`Lesson ${lesson.id} has duplicate case ${testCase.id}.`);
    }
    seenCases.add(testCase.id);
  });

  totalTestCases += testCases.length;
  console.log(`Lesson ${String(lesson.id).padStart(2, "0")}: ${lesson.title} (${testCases.length} test cases)`);
});

console.log(`Total lessons: ${lessons.length}`);
console.log(`Total test cases: ${totalTestCases}`);
