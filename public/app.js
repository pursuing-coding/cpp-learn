const lessons = Array.isArray(window.CPP_LESSONS) ? window.CPP_LESSONS : [];
const totalLessons = lessons.length;
const groupDefinitions = [
  { title: "阶段 1 · 语言基础", start: 0, end: 5 },
  { title: "阶段 2 · 核心语法与练习", start: 5, end: 10 },
  { title: "阶段 3 · 文件、测试与阶段项目", start: 10, end: 13 },
  { title: "阶段 4 · 字符串、对象与内存", start: 13, end: 18 },
  { title: "阶段 5 · 现代 C++ 与结课实战", start: 18, end: 24 }
];
const courseGroups = groupDefinitions
  .map((group) => ({ ...group, lessons: lessons.slice(group.start, group.end) }))
  .filter((group) => group.lessons.length > 0);

const progressStorageKey = "cpp-learn-progress-v2";
const resetStorageKey = "cpp-learn-reset-v3";
const themeStorageKey = "cpp-learn-theme";
const railStorageKey = "cpp-learn-rail";
const lastLessonStorageKey = "cpp-learn-last-lesson";
const legacyStateStorageKey = "cpp-learn-state-v1";
const judge0Endpoint = "https://ce.judge0.com/submissions";
const cppGccLanguageId = 105;
const cppCompilerOptions = "-std=c++17 -pthread";
const usesLocalRunner = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const executionTimeoutMs = 45_000;
const defaultSources = [
  { title: "cppreference: C++ language", url: "https://en.cppreference.com/w/cpp/language" },
  { title: "ISO C++ Core Guidelines", url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines" }
];

const levelList = document.querySelector("#levelList");
const lessonArticle = document.querySelector("#lessonArticle");
const lessonColumn = document.querySelector(".lesson-column");
const practiceColumn = document.querySelector(".practice-column");
const codeEditor = document.querySelector("#codeEditor");
const editorLines = document.querySelector("#editorLines");
const stdinInput = document.querySelector("#stdinInput");
const consoleOutput = document.querySelector("#consoleOutput");
const runMeta = document.querySelector("#runMeta");
const themeToggle = document.querySelector("#themeToggle");
const progressBar = document.querySelector("#progressBar");
const progressPercent = document.querySelector("#progressPercent");
const progressText = document.querySelector("#progressText");
const resetProgress = document.querySelector("#resetProgress");
const answerDrawer = document.querySelector("#answerDrawer");
const answerContent = document.querySelector("#answerContent");
const showAnswer = document.querySelector("#showAnswer");
const closeAnswer = document.querySelector("#closeAnswer");
const focusCode = document.querySelector("#focusCode");
const focusModal = document.querySelector("#focusModal");
const focusStdinInput = document.querySelector("#focusStdinInput");
const focusOutput = document.querySelector("#focusOutput");
const focusRunMeta = document.querySelector("#focusRunMeta");
const nextLessonButton = document.querySelector("#nextLesson");
const testCaseList = document.querySelector("#testCaseList");
const testSummary = document.querySelector("#testSummary");
const catalogToggle = document.querySelector("#catalogToggle");
const studyGrid = document.querySelector("#studyGrid");
const courseNav = document.querySelector("#courseNav");
const locateButtons = document.querySelectorAll("#locateError, #focusLocateError");
const retryButtons = document.querySelectorAll("#retryCase, #focusRetryCase");
const continueProject = document.querySelector("#continueProject");
const runButtons = document.querySelectorAll("#runCode, #focusRun");
const submitTask = document.querySelector("#submitTask");
const returnToCode = document.querySelector("#returnToCode");
const resetChapter = document.querySelector("#resetChapter");
const focusLessonTitle = document.querySelector("#focusLessonTitle");
const answerLessonTitle = document.querySelector("#answerLessonTitle");
const railToggle = document.querySelector("#railToggle");
const backHall = document.querySelector("#backHall");
const btnCheatsheet = document.querySelector("#btnCheatsheet");
const cheatsheetModal = document.querySelector("#cheatsheetModal");
const cheatsheetTabs = document.querySelector("#cheatsheetTabs");
const cheatsheetBody = document.querySelector("#cheatsheetBody");
const cheatsheetGrid = document.querySelector("#cheatsheetGrid");
const btnCloseCheatsheet = document.querySelector("#btnCloseCheatsheet");
const confirmModal = document.querySelector("#confirmModal");
const confirmModalTitle = document.querySelector("#confirmModalTitle");
const confirmModalDesc = document.querySelector("#confirmModalDesc");
const btnCloseConfirm = document.querySelector("#btnCloseConfirm");
const btnCancelConfirm = document.querySelector("#btnCancelConfirm");
const btnConfirmAction = document.querySelector("#btnConfirmAction");
const copyAnswerBtn = document.querySelector("#copyAnswerBtn");
const applyAnswerBtn = document.querySelector("#applyAnswerBtn");
const compactLayout = matchMedia("(max-width: 820px)");

const CPP_CHEATSHEET = [
  {
    cat: "basics",
    tag: "<iostream>",
    title: "基础 I/O 与常用类型",
    code: [
      "#include <iostream>",
      "#include <string>",
      "int count = 3; double price = 2.5;",
      "std::string name; std::cin >> name;",
      "std::cout << name << ':' << count << '\\n';"
    ].join("\n"),
    note: "换行优先用 `'\\n'`，避免 `std::endl` 每次强制刷新缓冲区。"
  },
  {
    cat: "basics",
    tag: "流程控制",
    title: "分支、循环与范围 for",
    code: [
      "if (score < 0 || score > 100) return 0;",
      "for (int i = 0; i < n; ++i) { /* ... */ }",
      "while (std::cin >> x) { total += x; }",
      "for (const auto& item : items) {",
      "    std::cout << item << '\\n';",
      "}"
    ].join("\n"),
    note: "只读遍历容器优先用 `const auto&`，既简洁又避免拷贝。"
  },
  {
    cat: "basics",
    tag: "传参惯例",
    title: "引用、const& 与函数拆分",
    code: [
      "int sum(const std::vector<int>& v) {",
      "    int s = 0;",
      "    for (int x : v) s += x;",
      "    return s;",
      "}",
      "void inc(int& x) { ++x; }"
    ].join("\n"),
    note: "基础小类型按值传递，只读大对象传 `const&`，需修改原值传 `&`。"
  },
  {
    cat: "containers",
    tag: "<vector>",
    title: "std::vector 动态数组",
    code: [
      "#include <vector>",
      "std::vector<int> nums = { 10, 20, 30 };",
      "nums.push_back(40);",
      "nums.size();   // 元素个数 (size_t)",
      "nums.empty();  // 判空首选",
      "nums.at(0);    // 带越界检查的访问"
    ].join("\n"),
    note: "默认首选连续容器；不确定下标安全时用 `.at(i)` 捕获越界。"
  },
  {
    cat: "containers",
    tag: "<string>",
    title: "字符串与整行读取",
    code: [
      "std::string line;",
      "std::getline(std::cin >> std::ws, line);",
      'auto pos = line.find(":");',
      "if (pos != std::string::npos) {",
      "    auto key = line.substr(0, pos);",
      "    auto val = line.substr(pos + 1);",
      "}"
    ].join("\n"),
    note: "`>>` 后紧接 `getline` 记得用 `std::ws` 吃掉残留换行符。"
  },
  {
    cat: "containers",
    tag: "<map>",
    title: "map / unordered_map 与 set",
    code: [
      "std::map<std::string, int> freq;",
      "++freq[word];",
      "if (auto it = freq.find(k); it != freq.end())",
      "    std::cout << it->second;",
      "std::unordered_set<int> seen;",
      "seen.insert(x); seen.count(x);"
    ].join("\n"),
    note: "只查不插请用 `.find()`，避免 `operator[]` 悄悄插入默认值 0。"
  },
  {
    cat: "oop",
    tag: "封装与枚举",
    title: "结构体、类封装与枚举类",
    code: [
      "enum class Status { Todo, Doing, Done };",
      "class Account {",
      "    int balance_ = 0;",
      "public:",
      "    explicit Account(int b) : balance_(b) {}",
      "    int balance() const { return balance_; }",
      "};"
    ].join("\n"),
    note: "单参构造加 `explicit` 防隐式转换；只读成员函数末尾加 `const`。"
  },
  {
    cat: "oop",
    tag: "virtual",
    title: "继承、多态与虚析构",
    code: [
      "class Shape {",
      "public:",
      "    virtual ~Shape() = default;",
      "    virtual double area() const = 0;",
      "};",
      "class Square : public Shape {",
      "    double area() const override { return s_*s_; }",
      "};"
    ].join("\n"),
    note: "多态基类必写 `virtual ~Base() = default`，派生重写加 `override`。"
  },
  {
    cat: "modern",
    tag: "<memory>",
    title: "智能指针与 RAII 资源管理",
    code: [
      "#include <memory>",
      "auto p = std::make_unique<Widget>(1);",
      "auto p2 = std::move(p);",
      "auto sp = std::make_shared<Node>();",
      "if (p2) p2->run();"
    ].join("\n"),
    note: "默认用 `std::unique_ptr` 独占管理，离开作用域自动析构，告别裸 `delete`。"
  },
  {
    cat: "modern",
    tag: "<algorithm>",
    title: "模板、optional 与 STL 算法",
    code: [
      "template <typename T>",
      "T clampMin(T v, T lo) { return v < lo ? lo : v; }",
      "std::optional<int> findId(const std::string& k);",
      "std::sort(v.begin(), v.end(),",
      "    [](int a, int b) { return a > b; });",
      "auto n = std::count_if(v.begin(), v.end(), pred);"
    ].join("\n"),
    note: "可能无结果时返回 `std::optional<T>`，避免用 `-1` 魔法值混淆业务含义。"
  }
];

const iconBookOpenSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
const iconCloseSvg = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 18L18 6M6 6l12 12"/></svg>';
const chevronDownSvg = '<svg class="hint-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';
const thinkChevronSvg = '<svg class="think-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>';

let activeSheet = null;
let sheetOpener = null;
let confirmActionHandler = null;
let railAnimTimer = null;
let stickyRailFrame = 0;

function syncStickyStageHeaders() {
  if (!courseNav || !levelList) return;
  const scrollTop = courseNav.scrollTop;
  const railTop = courseNav.getBoundingClientRect().top;
  for (const el of levelList.querySelectorAll(".level-group-title")) {
    const rect = el.getBoundingClientRect();
    const stuck = scrollTop > 4 && rect.top <= railTop + 2 && rect.bottom > railTop;
    el.classList.toggle("is-stuck", stuck);
  }
}

function scheduleStickyStageSync() {
  if (stickyRailFrame) return;
  stickyRailFrame = window.requestAnimationFrame(() => {
    stickyRailFrame = 0;
    syncStickyStageHeaders();
  });
}

const storedProgress = readStoredProgress() ?? emptyProgress("");
let progressResetId = storedProgress.resetId;
let completedLessons = storedProgress.completedLessons;
let passedTestCaseIdsByLessonId = storedProgress.passedTestCaseIdsByLessonId;
const draftStore = CppDrafts.create(lessons, progressResetId, () => readLegacyState().codeByChapter, () => {
  renderDraftFeedback();
  updateResetButtonState();
});
let editorSource;
let selectedTestCaseIdByLessonId = {};
let currentLessonIndex = 0;

let activeRun = null;
let errorLine;
let failedCase;

function getLessonKey(lesson) {
  return String(lesson?.id ?? "");
}

function getTestCases(lesson) {
  return lesson.testCases;
}

function normalizeCompletedCount(value) {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return 0;
  return Math.max(0, Math.min(totalLessons, Math.floor(numeric)));
}

function readLegacyState() {
  try {
    const raw = localStorage.getItem(legacyStateStorageKey);
    return raw ? JSON.parse(raw) ?? {} : {};
  } catch {
    return {};
  }
}

function emptyProgress(resetId) {
  return { resetId, completedLessons: 0, passedTestCaseIdsByLessonId: {} };
}

function readStoredProgress() {
  let resetId;
  try {
    resetId = localStorage.getItem(resetStorageKey);
    const raw = localStorage.getItem(progressStorageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if ((parsed.resetId ?? "") !== (resetId ?? "")) return emptyProgress(resetId ?? "");
      const completedIds = Array.isArray(parsed.completedLessonIds)
        ? new Set(parsed.completedLessonIds.map(String))
        : new Set();
      let completedCount = 0;

      while (completedCount < lessons.length && completedIds.has(getLessonKey(lessons[completedCount]))) {
        completedCount += 1;
      }

      return {
        resetId: resetId ?? "",
        completedLessons: normalizeCompletedCount(
          completedIds.size > 0 ? completedCount : parsed.completedLessons
        ),
        passedTestCaseIdsByLessonId:
          parsed.passedTestCaseIdsByLessonId && typeof parsed.passedTestCaseIdsByLessonId === "object"
            ? normalizePassedMap(parsed.passedTestCaseIdsByLessonId)
            : {}
      };
    }

    if (resetId !== null) return emptyProgress(resetId);
    const legacy = readLegacyState();
    if (Array.isArray(legacy.completedChapterIds)) {
      let completedCount = 0;
      const completedIds = new Set(legacy.completedChapterIds.map(Number));
      while (completedCount < lessons.length && completedIds.has(lessons[completedCount].id)) {
        completedCount += 1;
      }

      return {
        resetId: "",
        completedLessons: normalizeCompletedCount(completedCount),
        passedTestCaseIdsByLessonId:
          legacy.passedTestCaseIdsByChapter && typeof legacy.passedTestCaseIdsByChapter === "object"
            ? normalizePassedMap(legacy.passedTestCaseIdsByChapter)
            : {}
      };
    }
  } catch {
    return resetId == null ? null : emptyProgress(resetId);
  }

  return emptyProgress("");
}

function normalizePassedMap(value) {
  const map = {};

  for (const lesson of lessons) {
    const key = getLessonKey(lesson);
    const validIds = new Set(getTestCases(lesson).map((testCase) => testCase.id));
    const rawIds = Array.isArray(value[key])
      ? value[key]
      : Array.isArray(value[lesson.id])
        ? value[lesson.id]
        : [];
    map[key] = rawIds.map(String).filter((id) => validIds.has(id));
  }

  return map;
}

function readStoredTheme() {
  try {
    const shared = localStorage.getItem("pursuing-coding.theme");
    if (shared === "light" || shared === "dark") return shared;
    const theme = localStorage.getItem(themeStorageKey);
    if (theme === "light" || theme === "dark") return theme;

    const legacy = readLegacyState();
    return legacy.theme === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

function writeStoredProgress() {
  try {
    if ((localStorage.getItem(resetStorageKey) ?? "") !== progressResetId) return;
    localStorage.setItem(
      progressStorageKey,
      JSON.stringify({
        resetId: progressResetId,
        completedLessons,
        completedLessonIds: lessons.slice(0, completedLessons).map(getLessonKey),
        passedTestCaseIdsByLessonId,
        updatedAt: new Date().toISOString()
      })
    );
  } catch {
    // Progress persistence is optional.
  }
}

function refreshStoredProgress() {
  const latest = readStoredProgress();
  if (!latest) return true;
  const completionChanged = latest.completedLessons !== completedLessons;
  completedLessons = latest.completedLessons;
  passedTestCaseIdsByLessonId = latest.passedTestCaseIdsByLessonId;
  if (latest.resetId !== progressResetId || isLessonLocked(currentLessonIndex)) {
    if (latest.resetId !== progressResetId) draftStore.changeEpoch(latest.resetId);
    progressResetId = latest.resetId;
    showProgressReset();
    return false;
  }
  if (completionChanged) {
    renderProgress();
    renderLevels();
  }
  return true;
}

function getCurrentLesson() {
  return lessons[currentLessonIndex] || lessons[0];
}

function getSelectedTestCase(lesson = getCurrentLesson()) {
  const testCases = getTestCases(lesson);
  const selectedId = selectedTestCaseIdByLessonId[getLessonKey(lesson)];
  return testCases.find((testCase) => testCase.id === selectedId) || testCases[0];
}

function getPassedIds(lesson = getCurrentLesson()) {
  return new Set(passedTestCaseIdsByLessonId[getLessonKey(lesson)] || []);
}

function isLessonLocked(index) {
  return index > completedLessons;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function inlineCode(value) {
  let escaped = escapeHtml(value);
  escaped = escaped.replace(/`([^`]+)`/g, '<span class="code-pill">$1</span>');
  escaped = escaped.replace(/\*\*([^*]+)\*\*/g, '<strong class="prose-bold">$1</strong>');
  return escaped;
}

function safeExternalUrl(value) {
  try {
    const url = new URL(String(value), window.location.href);
    return url.protocol === "https:" ? escapeHtml(url.href) : "#";
  } catch {
    return "#";
  }
}

function initFocusModality() {
  const root = document.documentElement;
  const keyboardKeys = new Set(["Tab", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Escape", "F6"]);
  document.addEventListener("keydown", (event) => {
    if (keyboardKeys.has(event.key)) {
      root.classList.add("is-keyboard-nav");
    }
  }, true);
  document.addEventListener("pointerdown", () => {
    root.classList.remove("is-keyboard-nav");
  }, true);
}

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {}
  helper.remove();
  return ok;
}

function attachCopyButtonFeedback(button) {
  if (!button) return;
  const prevTimer = Number(button.dataset.copyTimer || 0);
  if (prevTimer) window.clearTimeout(prevTimer);
  button.textContent = "已复制";
  button.classList.add("is-copied");
  const timer = window.setTimeout(() => {
    button.textContent = "复制";
    button.classList.remove("is-copied");
    delete button.dataset.copyTimer;
  }, 1600);
  button.dataset.copyTimer = String(timer);
}

function renderMarkdown(markdown) {
  const lines = String(markdown || "").split(/\r?\n/);
  const html = [];
  let paragraph = [];
  let unorderedList = [];
  let orderedList = [];
  let blockquote = [];
  let tableRows = [];
  let insideCodeBlock = false;
  let codeBlockLang = "";
  let codeBlockContent = [];

  const flushParagraph = () => {
    if (paragraph.length > 0) {
      html.push(`<p>${inlineCode(paragraph.join(" "))}</p>`);
      paragraph = [];
    }
  };

  const flushUnorderedList = () => {
    if (unorderedList.length > 0) {
      html.push(`<ul>${unorderedList.map((item) => `<li>${inlineCode(item)}</li>`).join("")}</ul>`);
      unorderedList = [];
    }
  };

  const flushOrderedList = () => {
    if (orderedList.length > 0) {
      html.push(`<ol>${orderedList.map((item) => `<li>${inlineCode(item)}</li>`).join("")}</ol>`);
      orderedList = [];
    }
  };

  const flushBlockquote = () => {
    if (blockquote.length === 0) return;
    const first = blockquote[0];
    const calloutMatch = first.match(/^\[!(WARN|TIP)\]\s*(.*)$/i);
    if (calloutMatch) {
      const kind = calloutMatch[1].toLowerCase();
      const title = calloutMatch[2] || (kind === "warn" ? "常见避坑" : "工程提示");
      const bodyLines = blockquote.slice(1).filter(Boolean);
      const isBullets = bodyLines.length > 0 && bodyLines.every((l) => /^-\s+/.test(l));
      const bodyHtml = isBullets
        ? `<ul>${bodyLines.map((l) => `<li>${inlineCode(l.replace(/^-\s+/, ""))}</li>`).join("")}</ul>`
        : bodyLines.map((l) => `<p>${inlineCode(l)}</p>`).join("");
      html.push(`<div class="lesson-callout ${kind}"><span class="callout-title">${escapeHtml(title)}</span>${bodyHtml}</div>`);
    } else {
      html.push(`<blockquote>${inlineCode(blockquote.join(" "))}</blockquote>`);
    }
    blockquote = [];
  };

  const parseCells = (row) => row.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

  const flushTable = () => {
    if (tableRows.length < 2) {
      for (const r of tableRows) paragraph.push(r);
      tableRows = [];
      flushParagraph();
      return;
    }
    const headers = parseCells(tableRows[0]);
    const bodyStart = /^\|?[\s:-]+\|[\s|:-]*$/.test(tableRows[1]) ? 2 : 1;
    const bodyRows = tableRows.slice(bodyStart).map(parseCells);
    const thead = `<thead><tr>${headers.map((h) => `<th>${inlineCode(h)}</th>`).join("")}</tr></thead>`;
    const tbody = `<tbody>${bodyRows.map((cells) => `<tr>${cells.map((c) => `<td>${inlineCode(c)}</td>`).join("")}</tr>`).join("")}</tbody>`;
    html.push(`<table class="lesson-table">${thead}${tbody}</table>`);
    tableRows = [];
  };

  const flushAll = () => {
    flushParagraph();
    flushUnorderedList();
    flushOrderedList();
    flushBlockquote();
    if (tableRows.length > 0) flushTable();
  };

  for (const line of lines) {
    const trimmed = line.trim();

    if (insideCodeBlock) {
      if (trimmed.startsWith("```")) {
        insideCodeBlock = false;
        const codeText = codeBlockContent.join("\n");
        const isCpp = codeBlockLang === "cpp" || codeBlockLang === "c++";
        const isShell = codeBlockLang === "sh" || codeBlockLang === "bash";
        const isCopyable = isCpp || isShell;
        const renderedCode = isCpp ? highlightCpp(codeText) : escapeHtml(codeText);
        const langLabel = isCpp ? "C++" : isShell ? "Shell" : "示例";
        const preClass = isCpp ? ' class="is-cpp"' : isCopyable ? "" : ' class="is-output"';
        const preHtml = `<pre${preClass}><code>${renderedCode}</code></pre>`;
        html.push(isCopyable
          ? `<div class="code-example"><div class="code-example-bar"><span class="code-example-lang">${langLabel}</span><button class="copy-snippet-btn" type="button" aria-label="复制代码">复制</button></div>${preHtml}</div>`
          : `<div class="code-example"><div class="code-example-bar"><span class="code-example-lang">${langLabel}</span></div>${preHtml}</div>`);
        codeBlockContent = [];
        codeBlockLang = "";
      } else {
        codeBlockContent.push(line);
      }
      continue;
    }

    if (trimmed.startsWith("```")) {
      flushAll();
      insideCodeBlock = true;
      codeBlockLang = trimmed.slice(3).trim().toLowerCase();
      continue;
    }

    if (!trimmed) {
      flushAll();
      continue;
    }

    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      flushParagraph();
      flushUnorderedList();
      flushOrderedList();
      flushBlockquote();
      tableRows.push(trimmed);
      continue;
    }

    if (tableRows.length > 0) flushTable();

    if (trimmed.startsWith(">")) {
      flushParagraph();
      flushUnorderedList();
      flushOrderedList();
      const content = trimmed.slice(1).trim();
      blockquote.push(content);
      continue;
    }

    flushBlockquote();

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      flushParagraph();
      flushUnorderedList();
      flushOrderedList();
      const level = Math.min(3, heading[1].length + 1);
      html.push(`<h${level}>${inlineCode(heading[2])}</h${level}>`);
      continue;
    }

    const unorderedItem = trimmed.match(/^-\s+(.+)$/);
    if (unorderedItem) {
      flushParagraph();
      flushOrderedList();
      unorderedList.push(unorderedItem[1]);
      continue;
    }

    const orderedItem = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (orderedItem) {
      flushParagraph();
      flushUnorderedList();
      orderedList.push(orderedItem[2]);
      continue;
    }

    flushUnorderedList();
    flushOrderedList();
    paragraph.push(trimmed);
  }

  flushAll();

  return html.join("");
}

function attachDisclosureAnimation(detailsEl, bodyEl) {
  if (!detailsEl || !bodyEl) return;
  const summary = detailsEl.querySelector("summary");
  if (!summary) return;
  let anim = null;
  summary.addEventListener("click", (event) => {
    if (typeof bodyEl.animate !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    anim?.cancel();
    if (detailsEl.open) {
      const startH = bodyEl.getBoundingClientRect().height;
      anim = bodyEl.animate(
        [{ height: `${startH}px`, opacity: 1 }, { height: "0px", opacity: 0 }],
        { duration: 180, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      anim.onfinish = () => {
        detailsEl.open = false;
        anim = null;
      };
    } else {
      detailsEl.open = true;
      const targetH = bodyEl.scrollHeight;
      anim = bodyEl.animate(
        [{ height: "0px", opacity: 0 }, { height: `${targetH}px`, opacity: 1 }],
        { duration: 210, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
      );
      anim.onfinish = () => { anim = null; };
    }
  });
}

const lockIconSvg = '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.2" y="7.2" width="9.6" height="6.8" rx="1.8"/><path d="M5.4 7.2V5.3a2.6 2.6 0 0 1 5.2 0v1.9"/></svg>';

function renderLevels() {
  let lessonNumber = 0;
  levelList.innerHTML = courseGroups
    .map(
      (group) => `
        <section class="level-group">
          <div class="level-group-title">${escapeHtml(group.title)}</div>
          ${group.lessons
            .map((lesson) => {
              const itemIndex = lessonNumber;
              lessonNumber += 1;
              const isCurrent = itemIndex === currentLessonIndex;
              const isCompleted = itemIndex < completedLessons;
              const isLocked = isLessonLocked(itemIndex);
              const statusTitle = isLocked ? "完成前一章后解锁" : isCompleted ? "已完成" : isCurrent ? "当前章节" : "已解锁";
              const ariaLabel = `${itemIndex + 1}. ${lesson.title}，${statusTitle}`;

              return `
                <button class="level-item ${isCurrent ? "is-active" : ""} ${isCompleted ? "is-completed" : ""} ${isLocked ? "is-locked" : ""}" type="button" data-lesson-index="${itemIndex}" aria-label="${escapeHtml(ariaLabel)}" ${isCurrent ? 'aria-current="step"' : ''} ${isLocked ? 'disabled aria-disabled="true"' : 'aria-disabled="false"'}>
                  <span class="lesson-index">${String(itemIndex + 1).padStart(2, "0")}</span>
                  <span class="level-copy">
                    <strong>${escapeHtml(lesson.title)}</strong>
                  </span>
                  ${isLocked ? `<span class="lesson-lock" aria-hidden="true">${lockIconSvg}</span>` : ""}
                  <span class="lesson-status">${isCompleted ? "完成" : isLocked ? "锁定" : "解锁"}</span>
                </button>
              `;
            })
            .join("")}
        </section>
      `
    )
    .join("");
  scheduleStickyStageSync();
}

function renderLessonContent(lesson, displayIndex = currentLessonIndex) {
  const sources = lesson.sources?.length ? lesson.sources : defaultSources;
  const [guide, task] = lesson.tutorial.split(/^### 实战挑战\s*$/m);
  const goals = lesson.goals.map((goal, idx) => `
    <div class="stepper-item">
      <span class="stepper-num">${String(idx + 1).padStart(2, "0")}</span>
      <span class="stepper-text">${inlineCode(goal)}</span>
    </div>
  `).join("");
  const stdin = getTestCases(lesson)[0].stdin;
  const localRun = stdin ? "printf '%s\\n' '" + stdin.replaceAll("'", "'\"'\"'") + "' | ./practice" : "./practice";

  const thinkHtml = lesson.think
    ? `
      <details class="think-card" id="lessonThinkCard">
        <summary>
          <span class="think-summary-left">
            <span class="think-badge">思考一下</span>
            <span class="think-question">${inlineCode(lesson.think.question)}</span>
          </span>
          ${thinkChevronSvg}
        </summary>
        <div class="disclosure-body">
          <p class="think-answer">${inlineCode(lesson.think.answer)}</p>
        </div>
      </details>`
    : "";

  lessonArticle.innerHTML = `
    <div class="lesson-facts">
      <span class="fact-chapter">第 ${displayIndex + 1} / ${totalLessons} 章</span>
      <span class="fact-status" id="lessonFactStatus"></span>
    </div>
    <h1>${displayIndex + 1}. ${escapeHtml(lesson.title)}</h1>
    <section class="lesson-task" aria-labelledby="taskHeading">
      <h2 id="taskHeading">本章任务</h2>
      <div class="prose">${renderMarkdown(task || "")}</div>
    </section>
    <details class="hint-disclosure" id="lessonHintCard">
      <summary>
        <span class="hint-summary-left">
          <span class="hint-badge">提示</span>
          <span>展开解题思路</span>
        </span>
        ${chevronDownSvg}
      </summary>
      <div class="disclosure-body">
        <p class="hint-copy">${inlineCode(lesson.hint || "先保证程序结构完整，再逐步补齐逻辑。")}</p>
      </div>
    </details>
    ${lesson.id === 13 ? `
      <details class="study-disclosure project-bridge" id="projectBridge" hidden>
        <summary>继续开发成绩统计工具</summary>
        <ol>
          <li>编译文件版，试跑样例和一份坏数据。</li>
          <li>接入自己写的平均分和及格计数函数，再跑测试。</li>
          <li>写一条测试，添加最高分功能。</li>
        </ol>
        <button class="soft-button" id="downloadProject" type="button">下载项目 ZIP</button>
        <p>内含原稿、C++17 项目、样例数据和测试。</p>
      </details>` : ""}
    <div class="prose lesson-guide">${renderMarkdown(guide)}</div>
    ${thinkHtml}
    ${lesson.extra ? `
      <details class="study-disclosure">
        <summary>拓展阅读（选学）</summary>
        <div class="prose">${renderMarkdown(lesson.extra)}</div>
      </details>` : ""}
    ${displayIndex >= 2 ? `
      <details class="study-disclosure">
        <summary>在本机运行</summary>
        <p>下载源码，在保存它的目录打开终端。使用支持 C++17 的 <code>clang++</code> 或 <code>g++</code>。</p>
        <div class="prose">
          <div class="code-example">
            <div class="code-example-bar">
              <span class="code-example-lang">Shell</span>
              <button class="copy-snippet-btn" type="button" aria-label="复制运行命令">复制</button>
            </div>
            <pre><code>c++ -std=c++17 chapter-${lesson.id}.cpp -o practice\n${escapeHtml(localRun)}</code></pre>
          </div>
        </div>
      </details>` : ""}
    <details class="study-disclosure">
      <summary>学习目标与参考资料</summary>
      <div class="stepper-list">${goals}</div>
      <div class="source-links">${sources.map((source) =>
        `<a href="${safeExternalUrl(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title)}</a>`).join("")}</div>
    </details>
  `;
  attachDisclosureAnimation(
    lessonArticle.querySelector("#lessonHintCard"),
    lessonArticle.querySelector("#lessonHintCard .disclosure-body")
  );
  attachDisclosureAnimation(
    lessonArticle.querySelector("#lessonThinkCard"),
    lessonArticle.querySelector("#lessonThinkCard .disclosure-body")
  );
  updateProjectBridge();
}

function updateProjectBridge() {
  const bridge = document.querySelector("#projectBridge");
  const available = getCurrentLesson()?.id === 13 && completedLessons >= 13;
  if (bridge) bridge.hidden = !available;
  continueProject.hidden = !available;
}

function renderAnswerContent(lesson) {
  if (copyAnswerBtn) {
    copyAnswerBtn.textContent = "复制代码";
    copyAnswerBtn.classList.remove("is-copied");
  }
  answerContent.innerHTML = `
    <p>${inlineCode(lesson.hint || "参考下面的写法完成当前章节。")}</p>
    <div class="code-example">
      <div class="code-example-bar">
        <span class="code-example-lang">C++ · main.cpp</span>
      </div>
      <pre class="is-cpp"><code>${highlightCpp(lesson.answerCode || "")}</code></pre>
    </div>
  `;
}

function renderTestCases(lesson = getCurrentLesson()) {
  const caseDock = document.querySelector(".case-dock");
  const testCases = getTestCases(lesson);
  const selected = getSelectedTestCase(lesson);
  const passedIds = getPassedIds(lesson);
  const passedCount = testCases.filter((testCase) => passedIds.has(testCase.id)).length;

  caseDock.hidden = testCases.length === 1;

  testSummary.textContent = `${passedCount}/${testCases.length} 通过`;
  const factStatus = document.querySelector("#lessonFactStatus");
  if (factStatus) {
    factStatus.textContent = `${passedCount}/${testCases.length} 测试通过`;
    factStatus.classList.toggle("all-passed", passedCount === testCases.length && testCases.length > 0);
  }
  testCaseList.innerHTML = testCases
    .map((testCase) => {
      const isSelected = testCase.id === selected.id;
      const isPassed = passedIds.has(testCase.id);
      return `
        <button class="${isSelected ? "active" : ""} ${isPassed ? "is-passed" : ""}" type="button" data-test-case-id="${escapeHtml(testCase.id)}" aria-pressed="${isSelected ? "true" : "false"}">
          <span>${escapeHtml(testCase.title)}</span>
          ${isPassed ? "<span>✓</span>" : ""}
        </button>
      `;
    })
    .join("");
}

const cppTokens = [
  ["comment", /\/\/[^\r\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S]))/],
  ["string", /"(?:\\.|[^"\\\r\n])*"|'(?:\\.|[^'\\\r\n])*'/],
  ["preprocessor", /^[ \t]*#[ \t]*\w+(?:[ \t]+[<"][^\r\n>"]*[>"])?/],
  ["keyword", /\b(?:auto|bool|break|case|catch|char|class|const|constexpr|const_cast|continue|decltype|default|delete|do|double|dynamic_cast|else|enum|explicit|export|extern|false|final|float|for|friend|goto|if|inline|int|long|mutable|namespace|new|noexcept|nullptr|operator|override|private|protected|public|register|reinterpret_cast|return|short|signed|sizeof|static|static_assert|static_cast|struct|switch|template|this|throw|true|try|typedef|typeid|typename|union|unsigned|using|virtual|void|volatile|while)\b/],
  ["type", /\b(?:std::\w+|size_t|vector|string|string_view|map|unordered_map|set|pair|optional|nullopt|unique_ptr|shared_ptr|make_unique|make_shared|cout|cin|cerr|endl|getline|ws|fixed|setprecision|boolalpha|ifstream|ofstream|from_chars|errc|atomic|ostream|istream|move|sort|find_if|count_if|remove_if|accumulate|runtime_error|invalid_argument|exception|thread|npos)\b/],
  ["number", /\b\d+(?:\.\d+)?(?:[fFuUlL]+)?\b/]
];
const cppTokenPattern = new RegExp(cppTokens.map(([, pattern]) => `(${pattern.source})`).join("|"), "gm");

function highlightCpp(code) {
  let html = "";
  let offset = 0;
  for (const match of code.matchAll(cppTokenPattern)) {
    const kind = cppTokens[match.slice(1).findIndex((token) => token !== undefined)][0];
    html += escapeHtml(code.slice(offset, match.index));
    html += `<span class="hl-${kind}">${escapeHtml(match[0])}</span>`;
    offset = match.index + match[0].length;
  }
  return html + escapeHtml(code.slice(offset));
}

function syncHighlight(textarea, highlightNode) {
  if (!highlightNode) return;
  // The span preserves a leading newline, and the marker gives a final blank line a position.
  highlightNode.innerHTML = `<span>${highlightCpp(textarea.value)}\u200b</span>`;
}

function updateLineNumbers(textarea, lineNode) {
  if (!lineNode) return;
  const lines = Math.max(1, textarea.value.split("\n").length);
  lineNode.textContent = Array.from({ length: lines }, (_, index) => String(index + 1)).join("\n");
}

function syncLineScroll(textarea, lineNode, highlightNode) {
  const { clientWidth, clientHeight } = textarea;
  if (lineNode) {
    if (clientHeight && lineNode.offsetHeight !== clientHeight) lineNode.style.height = clientHeight + "px";
    lineNode.scrollTop = textarea.scrollTop;
  }
  if (!highlightNode) {
    const container = textarea.closest(".editor-container");
    highlightNode = container ? container.querySelector(".editor-highlight") : null;
  }
  if (highlightNode) {
    if (clientWidth && highlightNode.clientWidth !== clientWidth) highlightNode.style.width = clientWidth + "px";
    if (clientHeight && highlightNode.clientHeight !== clientHeight) highlightNode.style.height = clientHeight + "px";
    highlightNode.scrollTop = textarea.scrollTop;
    highlightNode.scrollLeft = textarea.scrollLeft;
  }
}

function syncEditorChrome(textarea, lineNode) {
  updateLineNumbers(textarea, lineNode);
  const container = textarea.closest(".editor-container");
  const highlightNode = container ? container.querySelector(".editor-highlight") : null;
  syncHighlight(textarea, highlightNode);
  syncLineScroll(textarea, lineNode, highlightNode);
}

function syncAnswerDrawerBounds() {
  if (!lessonColumn || !practiceColumn) return;

  const sidebar = document.querySelector("#courseNav");
  const sidebarRect = sidebar && sidebar.offsetWidth > 0 ? sidebar.getBoundingClientRect() : null;
  const lessonRect = lessonColumn.getBoundingClientRect();
  const practiceRect = practiceColumn.getBoundingClientRect();
  const leftEdge = sidebarRect ? Math.min(sidebarRect.left, lessonRect.left) : lessonRect.left;
  const left = Math.max(10, leftEdge);
  const safeRight = Math.min(lessonRect.right, practiceRect.left - 10);
  const right = Math.max(10, window.innerWidth - safeRight);

  document.documentElement.style.setProperty("--answer-drawer-left", `${left}px`);
  document.documentElement.style.setProperty("--answer-drawer-right", `${right}px`);
}

function renderDraftFeedback() {
  const lesson = getCurrentLesson();
  if (!lesson) return;
  const { message, sources } = draftStore.status(lesson, codeEditor.value);
  const feedback = document.querySelector("#draftFeedback");
  const status = document.querySelector("#draftStatus");
  feedback.hidden = !message;
  if (status.textContent !== message) status.textContent = message;
  document.querySelector("#downloadDrafts").textContent = sources.length > 1 ? "下载各版本" : "下载草稿";
}

function showProgressReset() {
  if (isFocusOpen()) setFocusMode(false);
  selectedTestCaseIdByLessonId = {};
  renderProgress();
  loadLesson(0);
  setConsole("已清除草稿和学习记录。", "已重置");
}

function renderProgress() {
  const percent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
  progressText.textContent = completedLessons + "/" + totalLessons + " 章";
  progressPercent.textContent = percent + "%";
  progressBar.style.width = percent + "%";
  updateProjectBridge();
  updateResetButtonState();
}

function updateResetButtonState() {
  const hasPassedTests = Object.values(passedTestCaseIdsByLessonId).some((ids) => Array.isArray(ids) && ids.length > 0);
  const canReset = completedLessons > 0 || draftStore.hasDrafts() || hasPassedTests;
  resetProgress.disabled = !canReset;
  resetProgress.setAttribute("aria-disabled", canReset ? "false" : "true");
}

function setNextLessonAction(index) {
  const lesson = lessons[index];
  const canOpen = Boolean(lesson) && !isLessonLocked(index);

  nextLessonButton.hidden = !canOpen;
  nextLessonButton.disabled = !canOpen;
  nextLessonButton.dataset.lessonIndex = canOpen ? String(index) : "";
  nextLessonButton.setAttribute("aria-hidden", canOpen ? "false" : "true");

  if (canOpen) {
    nextLessonButton.setAttribute("aria-label", `进入第 ${index + 1} 章：${lesson.title}`);
    nextLessonButton.title = `进入第 ${index + 1} 章`;
  } else {
    nextLessonButton.removeAttribute("aria-label");
    nextLessonButton.title = "";
  }
}

function hideNextLessonAction() {
  setNextLessonAction(-1);
}

function updateChapterResetState(lesson = getCurrentLesson()) {
  if (!resetChapter) return;
  resetChapter.hidden = !lesson || codeEditor.value === (lesson.starterCode ?? "");
}

function updateStdinPlaceholders(testCase) {
  const placeholder = testCase?.stdin ? "输入标准输入数据 (stdin)..." : "此用例无需输入";
  stdinInput.placeholder = placeholder;
  focusStdinInput.placeholder = placeholder;
}

function formatRunStatus(status, durationMs) {
  const ms = Number.isFinite(durationMs) && durationMs > 0 ? ` · ${durationMs}ms` : "";
  switch (status) {
    case "success":
      return `运行成功${ms}`;
    case "compile-error":
      return `编译错误${ms}`;
    case "runtime-error":
      return `运行错误${ms}`;
    case "timeout":
      return `运行超时${ms}`;
    case "learning-preview":
    case "preview-limited":
      return "教学预览";
    case "output-mismatch":
      return "输出未匹配";
    case "custom-stdin":
      return "自定义输入";
    case "run-error":
      return "执行失败";
    case "task-passed":
      return "验证通过";
    case "all-tests-passed":
      return "全部通过";
    case "tests-need-work":
      return "待修改";
    default:
      return `${status}${ms}`;
  }
}

function loadLesson(index) {
  if (!lessons[index] || isLessonLocked(index)) return;
  cancelRun();

  currentLessonIndex = index;
  const lesson = getCurrentLesson();
  const selected = getSelectedTestCase(lesson);
  const source = draftStore.load(lesson);
  try {
    localStorage.setItem(lastLessonStorageKey, String(lesson.id));
  } catch {}

  if (codeEditor.value !== source) codeEditor.value = source;
  editorSource = source;
  codeEditor.scrollTop = 0;
  codeEditor.scrollLeft = 0;
  stdinInput.value = selected.stdin || "";
  focusStdinInput.value = stdinInput.value;
  updateStdinPlaceholders(selected);
  syncEditorChrome(codeEditor, editorLines);
  lessonColumn.scrollTop = 0;
  practiceColumn.scrollTop = 0;

  if (focusLessonTitle) focusLessonTitle.textContent = `第 ${index + 1} 章 · ${lesson.title}`;
  if (answerLessonTitle) answerLessonTitle.textContent = `第 ${index + 1} 章 · ${lesson.title}`;

  renderLevels();
  if (!catalogToggle.offsetWidth) {
    levelList.querySelector(".level-item.is-active")?.scrollIntoView({ block: "nearest" });
  }
  renderLessonContent(lesson, index);
  renderAnswerContent(lesson);
  renderTestCases(lesson);
  setRunFeedback();
  setConsole("", source !== (lesson.starterCode ?? "") ? "草稿已恢复" : "等待运行");
  renderDraftFeedback();
  renderBackToCode();
  setAnswerDrawer(false);
  hideNextLessonAction();
  syncAnswerDrawerBounds();
  updateResetButtonState();
  updateChapterResetState(lesson);
}

function setAnswerDrawer(open) {
  if (open) syncAnswerDrawerBounds();
  answerDrawer.classList.toggle("is-open", open);
  document.body.classList.toggle("is-answer-open", open);
  answerDrawer.setAttribute("aria-hidden", open ? "false" : "true");
  answerDrawer.inert = !open;
  showAnswer.classList.toggle("is-active", open);
  showAnswer.setAttribute("aria-pressed", open ? "true" : "false");
  showAnswer.innerHTML = open
    ? `${iconCloseSvg}<span>隐藏答案</span>`
    : `${iconBookOpenSvg}<span>查看答案</span>`;
}

function setRailCollapsed(collapsed, { persist = true, animate = true } = {}) {
  const root = document.documentElement;
  if (animate) {
    void studyGrid.offsetWidth;
    root.classList.add("is-rail-animating");
    window.clearTimeout(railAnimTimer);
    railAnimTimer = window.setTimeout(() => {
      root.classList.remove("is-rail-animating");
      syncAnswerDrawerBounds();
    }, 320);
  }
  if (collapsed) root.dataset.rail = "collapsed";
  else delete root.dataset.rail;
  if (railToggle) {
    const label = collapsed ? "展开课程目录" : "收起课程目录";
    railToggle.setAttribute("aria-expanded", String(!collapsed));
    railToggle.setAttribute("aria-label", label);
    railToggle.title = label;
  }
  if (persist) {
    try { localStorage.setItem(railStorageKey, collapsed ? "collapsed" : "expanded"); } catch {}
  }
  if (!animate) syncAnswerDrawerBounds();
}

let activeCheatsheetCat = "all";

function renderCheatsheet(category = activeCheatsheetCat) {
  if (!cheatsheetGrid) return;
  activeCheatsheetCat = category;
  if (cheatsheetTabs) {
    for (const tab of cheatsheetTabs.querySelectorAll(".cheat-tab")) {
      const selected = tab.dataset.cat === category;
      tab.classList.toggle("is-active", selected);
      tab.setAttribute("aria-selected", String(selected));
    }
  }
  const items = category === "all"
    ? CPP_CHEATSHEET
    : CPP_CHEATSHEET.filter((item) => item.cat === category);
  cheatsheetGrid.innerHTML = items.map((item, idx) => `
    <section class="cheat-card" data-cheat-index="${idx}">
      <div class="cheat-card-top">
        <div class="cheat-card-meta">
          <strong class="cheat-card-title">${escapeHtml(item.title)}</strong>
          <span class="cheat-card-tag">${escapeHtml(item.tag)}</span>
        </div>
        <button class="cheat-copy-btn" type="button" aria-label="复制 ${escapeHtml(item.title)} 代码">复制</button>
      </div>
      <pre><code>${highlightCpp(item.code)}</code></pre>
      ${item.note ? `<p class="cheat-card-note">${inlineCode(item.note)}</p>` : ""}
    </section>
  `).join("");
  if (cheatsheetBody) cheatsheetBody.scrollTop = 0;
}

function openSheet(modal, opener) {
  if (!modal) return;
  if (activeSheet && activeSheet !== modal) closeSheet(activeSheet, { restoreFocus: false });
  activeSheet = modal;
  sheetOpener = opener || document.activeElement;
  modal.hidden = false;
  modal.setAttribute("aria-hidden", "false");
  void modal.offsetWidth;
  modal.classList.add("is-open");
  document.body.classList.add("is-sheet-open");
  const focusTarget = modal.querySelector("button, [tabindex]");
  focusTarget?.focus({ preventScroll: true });
}

function closeSheet(modal, { restoreFocus = true } = {}) {
  if (!modal || modal.hidden) return;
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  if (activeSheet === modal) activeSheet = null;
  if (!activeSheet) document.body.classList.remove("is-sheet-open");
  const opener = sheetOpener;
  if (activeSheet === null) sheetOpener = null;
  const finish = () => {
    if (!modal.classList.contains("is-open")) modal.hidden = true;
  };
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) finish();
  else window.setTimeout(finish, 180);
  if (restoreFocus && opener && typeof opener.focus === "function") {
    opener.focus({ preventScroll: true });
  }
}

function openConfirmSheet({ title, description, confirmLabel, onConfirm, opener }) {
  confirmModalTitle.textContent = title;
  confirmModalDesc.textContent = description;
  btnConfirmAction.textContent = confirmLabel;
  confirmActionHandler = onConfirm;
  openSheet(confirmModal, opener);
}

function performChapterReset() {
  const lesson = getCurrentLesson();
  if (!lesson) return;
  cancelRun();
  const starter = lesson.starterCode ?? "";
  codeEditor.value = starter;
  editorSource = starter;
  codeEditor.scrollTop = 0;
  codeEditor.scrollLeft = 0;
  syncEditorChrome(codeEditor, editorLines);
  setRunFeedback();
  setConsole("", "已恢复初始代码");
  draftStore.update(lesson, starter);
  renderDraftFeedback();
  updateResetButtonState();
  updateChapterResetState(lesson);
  if (getPassedIds(lesson).size > 0) setPassedTestCases(lesson, []);
}

function performProgressReset() {
  const nextEpoch = crypto.randomUUID?.() ?? String(Date.now());
  try {
    localStorage.setItem(resetStorageKey, nextEpoch);
  } catch {
    setConsoleStatus("浏览器未能重置进度", "warn");
    return;
  }
  progressResetId = nextEpoch;
  draftStore.reset(nextEpoch);
  passedTestCaseIdsByLessonId = {};
  completedLessons = 0;
  writeStoredProgress();
  showProgressReset();
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(themeStorageKey, theme);
    localStorage.setItem("pursuing-coding.theme", theme);
  } catch {
    // Keep the selected theme available for this session.
  }
  const meta = document.querySelector("#themeColor");
  if (meta) meta.content = theme === "dark" ? "#070b14" : "#eaf2fc";
  themeToggle.title = theme === "dark" ? "切换到浅色模式" : "切换到深色模式";
  themeToggle.setAttribute("aria-label", themeToggle.title);
}

function toggleThemeSmoothly(nextTheme) {
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  if (reducedMotion) {
    setTheme(nextTheme);
    return;
  }
  const root = document.documentElement;
  if (typeof document.startViewTransition === "function") {
    root.classList.add("is-theme-switching");
    const transition = document.startViewTransition(() => {
      setTheme(nextTheme);
    });
    transition.finished.finally(() => {
      root.classList.remove("is-theme-switching");
    });
    return;
  }
  root.classList.add("is-theme-fading");
  setTheme(nextTheme);
  window.setTimeout(() => {
    root.classList.remove("is-theme-fading");
  }, 240);
}

function normalizeOutput(value) {
  return String(value || "").replace(/\r\n/g, "\n").trim();
}

function formatTerminalBlock(value, emptyLabel = "(空内容)") {
  return String(value || "").trim() ? value : emptyLabel;
}

function explainOutputMismatch(actual, expected) {
  const normalizedActual = normalizeOutput(actual);
  const normalizedExpected = normalizeOutput(expected);

  if (!normalizedActual) return "程序当前没有输出；检查是否遗漏 std::cout 或提前 return。";
  if (normalizedActual.replace(/\s+/g, "") === normalizedExpected.replace(/\s+/g, "")) {
    return "内容基本一致，但空格或换行与预期不同；测试会按输出文本精确匹配。";
  }
  if (normalizedActual.toLowerCase() === normalizedExpected.toLowerCase()) {
    return "内容只在大小写上不同；输出文字需要和预期完全一致。";
  }
  const actualLines = normalizedActual.split("\n");
  const expectedLines = normalizedExpected.split("\n");
  const first = expectedLines.findIndex((line, index) => actualLines[index] !== line);
  const line = first === -1 ? expectedLines.length + 1 : first + 1;
  return `先核对第 ${line} 行。检查本用例的输入、循环边界和输出格式。`;
}

function explainExecutionIssue(output) {
  const text = String(output || "").toLowerCase();
  if (!text.trim()) return "";
  if (text.includes("expected ';'")) return "可能少了分号；检查报错行附近的语句结尾。";
  if (text.includes("was not declared")) return "可能使用了未声明的变量、函数或命名空间；检查拼写和作用域。";
  if (text.includes("no matching function")) return "函数参数类型或数量可能不匹配；检查函数声明和调用位置。";
  if (text.includes("undefined reference")) return "链接阶段找不到实现；检查函数是否只有声明没有定义。";
  if (text.includes("cannot convert") || text.includes("conversion")) return "类型转换可能不合法；检查赋值、函数参数和返回值类型。";
  if (text.includes("segmentation fault")) return "程序访问了无效内存；检查指针、数组下标和对象生命周期。";
  if (text.includes("timeout") || text.includes("time limit")) return "程序可能进入死循环或运行时间过长；检查循环退出条件。";
  return "请从第一条编译或运行错误开始处理，后续错误可能是连锁反应。";
}

function encodeBase64(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function decodeBase64(value) {
  if (!value) return "";

  try {
    const binary = atob(value);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    return value;
  }
}

async function fetchJudge0Result(payload, signal) {
  const response = await fetch(judge0Endpoint + "?base64_encoded=true&wait=false", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal,
    body: JSON.stringify(payload)
  });
  if (response.status === 429) throw new Error("在线编译请求过多，请稍等片刻再试。");
  if (!response.ok) throw new Error("在线运行服务提交失败 (HTTP " + response.status + ")。");

  const submission = await response.json();
  // Some instances return an already completed result.
  if (Number.isInteger(submission.status?.id) && submission.status.id > 2) return submission;
  if (typeof submission.token !== "string" || !submission.token) {
    throw new Error("在线运行服务没有返回提交令牌。");
  }

  const resultUrl = judge0Endpoint + "/" + encodeURIComponent(submission.token) + "?base64_encoded=true";
  while (true) {
    await new Promise((resolve, reject) => {
      if (signal.aborted) {
        reject(signal.reason);
        return;
      }
      const abort = () => {
        window.clearTimeout(timer);
        reject(signal.reason);
      };
      const timer = window.setTimeout(() => {
        signal.removeEventListener("abort", abort);
        resolve();
      }, 500);
      signal.addEventListener("abort", abort, { once: true });
    });
    const result = await fetch(resultUrl, { signal, cache: "no-store" });
    if (result.status === 429) throw new Error("在线编译请求过多，请稍等片刻再试。");
    if (!result.ok) throw new Error("在线运行服务查询失败 (HTTP " + result.status + ")。");
    const data = await result.json();
    if (!Number.isInteger(data.status?.id) || data.status.id < 1) {
      throw new Error("在线运行服务返回了无效状态。");
    }
    if (data.status.id > 2) return data;
  }
}

async function executeWithJudge0(code, stdin, signal) {
  const controller = new AbortController();
  const cancelRequest = () => controller.abort();
  signal.addEventListener("abort", cancelRequest, { once: true });
  const timeoutId = window.setTimeout(() => controller.abort(), executionTimeoutMs);

  let data;
  try {
    data = await fetchJudge0Result({
      source_code: encodeBase64(code),
      language_id: cppGccLanguageId,
      compiler_options: cppCompilerOptions,
      stdin: encodeBase64(stdin)
    }, controller.signal);
  } catch (error) {
    if (controller.signal.aborted && !signal.aborted) {
      throw new Error("在线编译超时，请稍后重试");
    }
    throw error;
  } finally {
    window.clearTimeout(timeoutId);
    signal.removeEventListener("abort", cancelRequest);
  }

  const stdout = decodeBase64(data.stdout);
  const stderr = decodeBase64(data.stderr || data.message);
  const compileOutput = decodeBase64(data.compile_output);
  const statusId = data.status?.id ?? -1;

  return {
    status: statusId === 3 ? "success" : "judge0-error",
    stdout,
    stderr,
    compileOutput,
    exitCode: statusId === 3 ? 0 : statusId,
    statusDescription: data.status?.description || "Unknown",
    durationMs: Math.round(Number(data.time) * 1000) || 0
  };
}

async function executeCode(code, stdin, signal) {
  if (!usesLocalRunner) return executeWithJudge0(code, stdin, signal);

  try {
    const response = await fetch("api/run", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal,
      body: JSON.stringify({ code, stdin })
    });
    const result = await response.json();
    return {
      status: response.ok ? result.status || "error" : "error",
      stdout: result.stdout || "",
      stderr: result.stderr || "",
      compileOutput: result.compileOutput || "",
      statusDescription: result.status || `HTTP ${response.status}`,
      durationMs: result.durationMs || 0
    };
  } catch (error) {
    if (signal.aborted) throw error;
    throw new Error("无法连接本地编译服务，请检查 npm start 是否正在运行。");
  }
}

function setConsole(text, status, severity = "") {
  consoleOutput.textContent = text;
  focusOutput.textContent = text;
  consoleOutput.scrollTop = 0;
  focusOutput.scrollTop = 0;
  setConsoleStatus(status, severity);
}

function setConsoleStatus(status, severity = "") {
  const statusClass = severity ? `status-${severity}` : "";
  runMeta.textContent = status;
  focusRunMeta.textContent = status;
  runMeta.className = statusClass ? `run-meta ${statusClass}` : "run-meta";
  focusRunMeta.className = statusClass ? `run-meta ${statusClass}` : "run-meta";
}

function setPassedTestCases(lesson, testCaseIds) {
  const key = getLessonKey(lesson);
  passedTestCaseIdsByLessonId[key] = Array.from(new Set(testCaseIds));
  writeStoredProgress();
  renderTestCases(lesson);
  updateResetButtonState();
}

function setActiveRun(run) {
  activeRun = run;
  submitTask.disabled = Boolean(run);
  runButtons.forEach((button) => {
    button.dataset.running = run ? "true" : "false";
    button.querySelector("[data-run-label]").textContent = run ? "停止" : button.id === "runCode" ? "运行代码" : "运行";
  });
  renderRunFeedback();
}

function setRunFeedback(result, testCase) {
  const isCompileError = result?.status === "compile-error" || (result?.status === "judge0-error" && result.exitCode === 6);
  const diagnostic = isCompileError ? [result.compileOutput, result.stderr].filter(Boolean).join("\n") : "";
  const match = diagnostic.match(/(?:^|[\/\\\s])main\.cpp:(\d+):\d+:\s*(?:fatal )?error:/m);
  errorLine = match ? Number(match[1]) : undefined;
  failedCase = testCase;
  renderRunFeedback();
}

function renderRunFeedback() {
  locateButtons.forEach(button => {
    button.hidden = !errorLine || Boolean(activeRun);
    if (errorLine) button.textContent = `定位第 ${errorLine} 行`;
  });
  retryButtons.forEach(button => {
    button.hidden = !failedCase || Boolean(activeRun);
  });
  document.querySelector("#focusOutputActions").hidden = Boolean(activeRun) || (!errorLine && !failedCase);
}

function revealResult() {
  if (compactLayout.matches && !isFocusOpen()) {
    consoleOutput.parentElement.scrollIntoView({ block: "nearest" });
  }
}

function renderBackToCode() {
  const rect = codeEditor.getBoundingClientRect();
  const viewportTop = window.visualViewport?.offsetTop ?? 0;
  const viewportBottom = viewportTop + (window.visualViewport?.height ?? window.innerHeight);
  returnToCode.hidden = !compactLayout.matches || isFocusOpen() ||
    (rect.bottom > viewportTop && rect.top < viewportBottom);
}

function canApplyRun(run, source) {
  return activeRun === run && refreshStoredProgress() && activeRun === run && source === codeEditor.value;
}

function cancelRun() {
  if (!activeRun) return;
  activeRun.abort();
  setActiveRun(null);
}

function toggleRun(followOutput = true) {
  if (activeRun) {
    cancelRun();
    setConsoleStatus(usesLocalRunner ? "已停止" : "已停止等待");
  } else {
    runCode(followOutput);
  }
}

async function runCode(followOutput = true) {
  if (activeRun || !refreshStoredProgress()) return null;
  const lesson = getCurrentLesson();
  const selected = getSelectedTestCase(lesson);
  const sourceCode = codeEditor.value;
  const stdin = isFocusOpen() ? focusStdinInput.value : stdinInput.value;
  const run = new AbortController();
  setActiveRun(run);
  setConsoleStatus("运行中");

  try {
    const result = await executeCode(sourceCode, stdin, run.signal);
    if (!canApplyRun(run, sourceCode)) return null;
    setRunFeedback();

    const preview = result.status === "learning-preview" || result.status === "preview-limited";
    let text = [result.compileOutput, result.stdout, result.stderr].filter(Boolean).join("\n") || "程序运行完成，但没有输出。";
    let status = formatRunStatus(result.status || result.statusDescription, result.durationMs);
    let severity = result.status === "success" ? "success" : preview ? "warn" : "error";

    if (result.status === "success" && stdin === (selected.stdin || "")) {
      const actual = normalizeOutput(result.stdout);
      const expected = normalizeOutput(selected.expectedOutput);
      if (actual === expected) {
        setPassedTestCases(lesson, [...getPassedIds(lesson), selected.id]);
        text += `\n[测试用例通过: ${selected.title}]`;
      } else {
        const mismatchExplanation = explainOutputMismatch(result.stdout, selected.expectedOutput);
        setPassedTestCases(lesson, [...getPassedIds(lesson)].filter((id) => id !== selected.id));
        text += `\n[输出未匹配预期]\n预期输出:\n${selected.expectedOutput}\n实际输出:\n${formatTerminalBlock(result.stdout, "(空输出)")}\n[排查提示]: ${mismatchExplanation}\n[本章提示]: ${lesson.hint}`;
        status = formatRunStatus("output-mismatch");
        severity = "warn";
        setRunFeedback(result, selected);
      }
    } else if (result.status === "success") {
      text += `\n[本次使用自定义输入，未计入测试用例完成]\n测试用例输入:\n${formatTerminalBlock(selected.stdin, "(无标准输入)")}`;
      status = formatRunStatus("custom-stdin");
      severity = "warn";
    } else if (!preview) {
      setRunFeedback(result);
      const explanation = explainExecutionIssue([result.compileOutput, result.stderr].filter(Boolean).join("\n"));
      if (explanation) text += `\n[错误提示]: ${explanation}\n[本章提示]: ${lesson.hint}`;
    }

    setConsole(text, status, severity);
    if (followOutput) revealResult();
    return result;
  } catch (error) {
    if (activeRun !== run) return null;
    setRunFeedback();
    const message = error instanceof Error ? error.message : String(error);
    setConsole(`[执行错误]: ${message}`, formatRunStatus("run-error"), "error");
    if (followOutput) revealResult();
    return null;
  } finally {
    if (activeRun === run) setActiveRun(null);
  }
}

async function runAllTests(options = {}) {
  if (activeRun || !refreshStoredProgress()) return false;
  const lessonIndex = currentLessonIndex;
  const lesson = getCurrentLesson();
  const testCases = getTestCases(lesson);
  const sourceCode = codeEditor.value;
  const passedThisRun = [];
  const lines = [`[运行本章全部测试: ${testCases.length} 个用例]`];
  let stoppedEarly = false;
  let firstFailedCase;
  let firstError;
  const run = new AbortController();
  setRunFeedback();
  setActiveRun(run);

  try {
    for (let index = 0; index < testCases.length; index += 1) {
      const testCase = testCases[index];
      lines.push("", `[${index + 1}/${testCases.length}] ${testCase.title}`);
      setConsole(lines.join("\n"), "运行中");

      const result = await executeCode(sourceCode, testCase.stdin || "", run.signal);
      if (activeRun !== run) return false;

      if (result.compileOutput) lines.push("[编译输出]", result.compileOutput);
      if (result.stderr) lines.push("[运行输出]", result.stderr);

      if (result.status !== "success") {
        firstError = result;
        const explanation = explainExecutionIssue([result.compileOutput, result.stderr].filter(Boolean).join("\n"));
        lines.push(`[状态]: ${result.statusDescription || result.status}`);
        if (explanation) lines.push(`[错误提示]: ${explanation}`);
        lines.push(`[本章提示]: ${lesson.hint}`);
        stoppedEarly = true;
        break;
      }

      const actual = normalizeOutput(result.stdout);
      const expected = normalizeOutput(testCase.expectedOutput);

      if (actual === expected) {
        passedThisRun.push(testCase.id);
        lines.push(`[通过] ${testCase.title}`);
      } else {
        firstFailedCase ??= testCase;
        const mismatchExplanation = explainOutputMismatch(result.stdout, testCase.expectedOutput);
        lines.push(
          `[未通过] ${testCase.title}`,
          `预期输出:\n${testCase.expectedOutput}`,
          `实际输出:\n${formatTerminalBlock(result.stdout, "(空输出)")}`,
          `[排查提示]: ${mismatchExplanation}`,
          `[本章提示]: ${lesson.hint}`
        );
      }
    }

    if (!canApplyRun(run, sourceCode)) return false;
    setRunFeedback(firstError, firstFailedCase);
    const allPassed = passedThisRun.length === testCases.length;
    const previousCompleted = completedLessons;
    if (allPassed && options.submitAfter) completedLessons = Math.max(completedLessons, lessonIndex + 1);
    lines.push("", `[全测完成: 本次 ${passedThisRun.length}/${testCases.length} 通过]`);
    setPassedTestCases(lesson, passedThisRun);

    if (allPassed) {
      lines.push("[本章全部测试通过]");
      if (options.submitAfter) {
        const nextCompleted = completedLessons;
        renderProgress();
        renderLevels();
        if (nextCompleted > previousCompleted && lessons[nextCompleted]) {
          lines.push(`Unlocked: ${nextCompleted + 1}. ${lessons[nextCompleted].title}`);
          setNextLessonAction(nextCompleted);
        } else if (nextCompleted >= totalLessons) {
          lines.push("All lessons completed.");
          hideNextLessonAction();
        } else {
          setNextLessonAction(lessonIndex + 1);
        }
      }
      setConsole(lines.join("\n"), formatRunStatus(options.submitAfter ? "task-passed" : "all-tests-passed"), "success");
    } else {
      if (stoppedEarly) lines.push("[已提前停止，请先处理上面的编译或运行错误]");
      if (options.submitAfter) hideNextLessonAction();
      setConsole(lines.join("\n"), formatRunStatus("tests-need-work"), "warn");
    }
    revealResult();

    return allPassed;
  } catch (error) {
    if (!canApplyRun(run, sourceCode)) return false;
    const message = error instanceof Error ? error.message : String(error);
    lines.push(`[执行错误]: ${message}`);
    setPassedTestCases(lesson, passedThisRun);
    setConsole(lines.join("\n"), formatRunStatus("run-error"), "error");
    revealResult();
    if (options.submitAfter) hideNextLessonAction();
    return false;
  } finally {
    if (activeRun === run) setActiveRun(null);
  }
}

function editRange(textarea, start, end, replacement, selectionStart, selectionEnd = selectionStart, direction = "none") {
  textarea.setSelectionRange(start, end);
  const edited = replacement ? document.execCommand("insertText", false, replacement) : document.execCommand("delete");
  if (!edited) {
    textarea.setRangeText(replacement, start, end);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }
  textarea.setSelectionRange(selectionStart, selectionEnd, direction);
}

function lineStartAt(value, offset) {
  return offset ? value.lastIndexOf("\n", offset - 1) + 1 : 0;
}

const indent = "    ";

function indentSelection(textarea, outdent) {
  const { value, selectionStart: start, selectionEnd: end, selectionDirection } = textarea;
  if (!outdent && start === end) {
    editRange(textarea, start, end, indent, start + indent.length);
    return;
  }

  const first = lineStartAt(value, start);
  const last = start !== end && value[end - 1] === "\n" ? end - 1 : end;
  const nextBreak = value.indexOf("\n", last);
  const limit = nextBreak === -1 ? value.length : nextBreak;
  const original = value.slice(first, limit);
  let lineStart = first;
  let movedStart = start;
  let movedEnd = end;
  const added = outdent ? "" : indent;
  const replacement = original.split("\n").map(line => {
    const removed = outdent ? line.match(/^(?: {1,4}|\t)/)?.[0].length ?? 0 : 0;
    if (lineStart <= start) movedStart += added.length - Math.min(removed, start - lineStart);
    if (lineStart <= end) movedEnd += added.length - Math.min(removed, end - lineStart);
    lineStart += line.length + 1;
    return added + line.slice(removed);
  }).join("\n");
  if (replacement !== original) editRange(textarea, first, limit, replacement, movedStart, movedEnd, selectionDirection);
}

function autoIndentLine(textarea) {
  const { value, selectionStart: start, selectionEnd: end } = textarea;
  const currentLine = value.slice(lineStartAt(value, start), start);
  const leading = currentLine.match(/^[ \t]*/)[0];
  const code = currentLine.replace(/\/\/.*|\/\*.*?(?:\*\/|$)|"(?:\\.|[^"\\])*(?:"|$)|'(?:\\.|[^'\\])*(?:'|$)/g, "");
  const opensBlock = code.trimEnd().endsWith("{");
  const newline = "\n" + leading + (opensBlock ? indent : "");
  const closing = opensBlock && start === end ? value.slice(end).match(/^[ \t]*(?=\})/) : null;
  const replacement = closing ? newline + "\n" + leading : newline;
  editRange(textarea, start, end + (closing?.[0].length ?? 0), replacement, start + newline.length);
}

function bindEditorShortcuts(textarea, runAction, submitAction) {
  let tabMovesFocus = false;
  textarea.addEventListener("blur", () => { tabMovesFocus = false; });
  textarea.addEventListener("keydown", (event) => {
    if (event.isComposing || event.keyCode === 229) return;

    if (event.key === "Escape") {
      tabMovesFocus = true;
      return;
    }

    if (event.key === "Tab" && tabMovesFocus) {
      tabMovesFocus = false;
      return;
    }

    tabMovesFocus = false;
    if (event.key === "Tab") {
      event.preventDefault();
      indentSelection(textarea, event.shiftKey);
      return;
    }

    if (event.key === "Backspace" && !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey) {
      const { value, selectionStart: start, selectionEnd: end } = textarea;
      if (start === end && start > 0) {
        const before = value.slice(lineStartAt(value, start), start);
        if (before.length > 0 && /^ +$/.test(before)) {
          event.preventDefault();
          const step = ((before.length - 1) % indent.length) + 1;
          editRange(textarea, start - step, start, "", start - step);
          return;
        }
      }
    }

    if ((event.ctrlKey || event.metaKey) && !event.altKey && (event.key === "/" || event.code === "Slash")) {
      event.preventDefault();
      toggleCppComments(textarea);
      return;
    }

    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      if (event.shiftKey && submitAction) {
        submitAction();
      } else {
        runAction();
      }
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      autoIndentLine(textarea);
    }
  });
}

function toggleCppComments(textarea) {
  const { value, selectionStart: start, selectionEnd: end, selectionDirection } = textarea;
  const lineStart = start === 0 ? 0 : value.lastIndexOf("\n", start - 1) + 1;
  const lastOffset = end > start ? end - 1 : end;
  const nextBreak = value.indexOf("\n", lastOffset);
  const lineEnd = nextBreak < 0 ? value.length : nextBreak;
  const lines = value.slice(lineStart, lineEnd).split("\n");
  const nonEmpty = lines.filter((line) => line.trim().length > 0);
  const uncomment = nonEmpty.length > 0 && nonEmpty.every((line) => /^\s*\/\//.test(line));
  const minIndent = !uncomment && nonEmpty.length ? Math.min(...nonEmpty.map((line) => line.match(/^\s*/)[0].length)) : 0;
  let firstDelta = 0;
  let totalDelta = 0;
  const replacement = lines.map((line, index) => {
    let next = line;
    if (uncomment) next = line.replace(/^(\s*)\/\/\s?/, "$1");
    else if (line.trim().length > 0) next = line.slice(0, minIndent) + "// " + line.slice(minIndent);
    else if (lines.length === 1) next = line + "// ";
    const delta = next.length - line.length;
    if (index === 0) firstDelta = delta;
    totalDelta += delta;
    return next;
  }).join("\n");
  editRange(textarea, lineStart, lineEnd, replacement,
    start === end ? Math.max(lineStart, start + firstDelta) : Math.max(lineStart, start + (start > lineStart ? firstDelta : 0)),
    start === end ? Math.max(lineStart, start + firstDelta) : Math.max(lineStart, end + totalDelta),
    selectionDirection
  );
}

function bindEditorChrome(textarea, lineNode) {
  const container = textarea.parentElement;
  const highlight = container.querySelector(".editor-highlight");
  syncEditorChrome(textarea, lineNode);
  textarea.addEventListener("input", () => syncEditorChrome(textarea, lineNode));
  const syncScroll = () => syncLineScroll(textarea, lineNode, highlight);
  textarea.addEventListener("scroll", syncScroll);
  textarea.addEventListener("compositionstart", () => container.classList.add("is-composing"));
  textarea.addEventListener("compositionend", () => {
    container.classList.remove("is-composing");
    syncEditorChrome(textarea, lineNode);
  });
  if (typeof ResizeObserver === "function") {
    new ResizeObserver(() => {
      if (document.documentElement.classList.contains("is-rail-animating")) return;
      syncScroll();
    }).observe(textarea);
  }
  EditorCaret.attach(textarea, highlight);
}

function isFocusOpen() {
  return focusModal.matches(":modal");
}

function setFocusMode(open) {
  const { selectionStart, selectionEnd, selectionDirection, scrollTop, scrollLeft } = codeEditor;
  codeEditor.blur();
  focusModal.close();
  focusCode.setAttribute("aria-expanded", String(open));
  focusModal.setAttribute("role", open ? "dialog" : "region");
  focusModal.setAttribute("aria-label", open ? "专注代码" : "代码练习");
  document.body.classList.toggle("is-focus-open", open);
  if (open) {
    focusStdinInput.value = stdinInput.value;
    focusModal.showModal();
    codeEditor.focus({ preventScroll: true });
  } else {
    stdinInput.value = focusStdinInput.value;
    focusModal.show();
    focusCode.focus({ preventScroll: true });
  }
  codeEditor.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
  codeEditor.scrollTop = scrollTop;
  codeEditor.scrollLeft = scrollLeft;
  renderBackToCode();
}

function saveEditorChange() {
  const lesson = getCurrentLesson();
  if (codeEditor.value === editorSource || !refreshStoredProgress()) return;
  editorSource = codeEditor.value;
  if (activeRun) {
    cancelRun();
    setConsole("代码已修改，请重新运行。", "等待运行");
  }
  errorLine = undefined;
  if (consoleOutput.textContent) {
    runMeta.textContent = focusRunMeta.textContent = "代码有改动";
    runMeta.className = "run-meta";
    focusRunMeta.className = "run-meta";
  }
  renderRunFeedback();
  draftStore.update(lesson, editorSource);
  renderDraftFeedback();
  updateResetButtonState();
  updateChapterResetState(lesson);
  if (getPassedIds(lesson).size > 0) setPassedTestCases(lesson, []);
}

function setCatalog(open) {
  studyGrid.classList.toggle("catalog-open", open);
  catalogToggle.setAttribute("aria-expanded", String(open));
}

function selectCase(testCase) {
  selectedTestCaseIdByLessonId[getLessonKey(getCurrentLesson())] = testCase.id;
  stdinInput.value = testCase.stdin || "";
  if (isFocusOpen()) focusStdinInput.value = stdinInput.value;
  updateStdinPlaceholders(testCase);
  renderTestCases();
}

function focusEditor() {
  codeEditor.scrollIntoView({ block: "nearest" });
  codeEditor.focus({ preventScroll: true });
}

function locateCompilerError() {
  if (!errorLine) return;
  const lines = codeEditor.value.split("\n");
  if (errorLine > lines.length) return;
  const offset = lines.slice(0, errorLine - 1).reduce((sum, line) => sum + line.length + 1, 0);
  focusEditor();
  codeEditor.setSelectionRange(offset, offset + lines[errorLine - 1].length);
  codeEditor.scrollTop = (errorLine - 1) * parseFloat(getComputedStyle(codeEditor).lineHeight) - codeEditor.clientHeight / 3;
}

function downloadCurrentCode() {
  CppProject.download(new Blob([codeEditor.value], { type: "text/plain;charset=utf-8" }), `chapter-${getCurrentLesson().id}.cpp`);
}

function bindEvents() {
  catalogToggle.addEventListener("click", () => setCatalog(!studyGrid.classList.contains("catalog-open")));
  levelList.addEventListener("click", (event) => {
    const item = event.target.closest(".level-item");
    if (!item) return;
    const lessonIndex = Number(item.dataset.lessonIndex || 0);
    if (item.disabled || isLessonLocked(lessonIndex)) return;
    loadLesson(lessonIndex);
    if (studyGrid.classList.contains("catalog-open")) {
      setCatalog(false);
      catalogToggle.focus({ preventScroll: true });
    }
  });

  document.addEventListener("click", (event) => {
    if (!studyGrid.classList.contains("catalog-open")) return;
    if (event.target.closest("#courseNav") || event.target.closest("#catalogToggle")) return;
    setCatalog(false);
  });

  testCaseList.addEventListener("click", (event) => {
    const item = event.target.closest("button[data-test-case-id]");
    if (!item) return;
    const lesson = getCurrentLesson();
    const testCase = getTestCases(lesson).find((candidate) => candidate.id === item.dataset.testCaseId);
    if (!testCase) return;

    selectCase(testCase);
    testCaseList.querySelector("[aria-pressed=true]")?.focus({ preventScroll: true });
  });

  document.querySelector("#downloadCode").addEventListener("click", downloadCurrentCode);
  document.querySelector("#downloadDrafts").addEventListener("click", () => {
    const lesson = getCurrentLesson();
    const { sources } = draftStore.status(lesson, codeEditor.value);
    if (sources.length > 1) {
      CppProject.download(CppProject.packDrafts(lesson.id, sources), `chapter-${lesson.id}-drafts.zip`);
    } else {
      downloadCurrentCode();
    }
  });
  locateButtons.forEach(button => button.addEventListener("click", locateCompilerError));
  returnToCode.addEventListener("click", focusEditor);
  retryButtons.forEach(button => button.addEventListener("click", () => {
    if (!failedCase || activeRun) return;
    selectCase(failedCase);
    runCode();
  }));
  continueProject.addEventListener("click", () => {
    const bridge = document.querySelector("#projectBridge");
    if (!bridge || bridge.hidden) return;
    bridge.open = true;
    bridge.scrollIntoView({ block: "nearest" });
    bridge.querySelector("summary").focus({ preventScroll: true });
  });
  function handleSnippetCopy(event) {
    const button = event.target.closest(".copy-snippet-btn");
    if (!button) return;
    const codeEl = button.closest(".code-example")?.querySelector("code");
    if (!codeEl) return;
    copyToClipboard(codeEl.textContent || "").then((ok) => {
      if (ok) attachCopyButtonFeedback(button);
    });
  }

  lessonArticle.addEventListener("click", (event) => {
    handleSnippetCopy(event);
    if (event.target.closest("#downloadProject") && !continueProject.hidden) {
      CppProject.download(CppProject.pack(codeEditor.value), "score-stats.zip");
    }
  });
  answerContent.addEventListener("click", handleSnippetCopy);

  runButtons.forEach(button => button.addEventListener("click", () => toggleRun()));
  submitTask.addEventListener("click", () => runAllTests({ submitAfter: true }));

  codeEditor.addEventListener("input", (event) => {
    if (!event.isComposing) saveEditorChange();
  });
  codeEditor.addEventListener("compositionend", saveEditorChange);

  focusCode.addEventListener("click", () => {
    if (!refreshStoredProgress()) return;
    setAnswerDrawer(false);
    setFocusMode(true);
  });

  document.querySelector("#closeFocus").addEventListener("click", () => setFocusMode(false));
  focusModal.addEventListener("cancel", event => {
    event.preventDefault();
    setFocusMode(false);
  });
  bindEditorShortcuts(codeEditor, () => toggleRun(false), () => runAllTests({ submitAfter: true }));
  bindEditorChrome(codeEditor, editorLines);

  focusModal.addEventListener("click", (event) => {
    if (!isFocusOpen() || event.target !== focusModal) return;
    const bounds = focusModal.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) setFocusMode(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || event.isComposing || isFocusOpen()) return;
    if (activeSheet) {
      closeSheet(activeSheet);
    } else if (studyGrid.classList.contains("catalog-open")) {
      setCatalog(false);
      catalogToggle.focus({ preventScroll: true });
    } else if (answerDrawer.classList.contains("is-open")) {
      setAnswerDrawer(false);
      showAnswer.focus({ preventScroll: true });
    }
  });

  railToggle?.addEventListener("click", () => {
    const collapsed = document.documentElement.dataset.rail === "collapsed";
    setRailCollapsed(!collapsed);
  });
  courseNav?.addEventListener("scroll", scheduleStickyStageSync, { passive: true });

  btnCheatsheet?.addEventListener("click", () => {
    renderCheatsheet("all");
    openSheet(cheatsheetModal, btnCheatsheet);
  });
  cheatsheetTabs?.addEventListener("click", (event) => {
    const tab = event.target.closest(".cheat-tab");
    if (!tab?.dataset.cat) return;
    renderCheatsheet(tab.dataset.cat);
  });
  cheatsheetGrid?.addEventListener("click", (event) => {
    const btn = event.target.closest(".cheat-copy-btn");
    if (!btn) return;
    const code = btn.closest(".cheat-card")?.querySelector("pre code")?.textContent || "";
    copyToClipboard(code).then((ok) => {
      if (!ok) return;
      btn.textContent = "已复制";
      btn.classList.add("is-copied");
      window.setTimeout(() => {
        btn.textContent = "复制";
        btn.classList.remove("is-copied");
      }, 1500);
    });
  });
  btnCloseCheatsheet?.addEventListener("click", () => closeSheet(cheatsheetModal));
  cheatsheetModal?.addEventListener("click", (event) => {
    if (event.target === cheatsheetModal) closeSheet(cheatsheetModal);
  });

  btnCloseConfirm?.addEventListener("click", () => closeSheet(confirmModal));
  btnCancelConfirm?.addEventListener("click", () => closeSheet(confirmModal));
  confirmModal?.addEventListener("click", (event) => {
    if (event.target === confirmModal) closeSheet(confirmModal);
  });
  btnConfirmAction?.addEventListener("click", () => {
    const handler = confirmActionHandler;
    confirmActionHandler = null;
    closeSheet(confirmModal, { restoreFocus: false });
    if (typeof handler === "function") handler();
  });

  copyAnswerBtn?.addEventListener("click", () => {
    const code = getCurrentLesson()?.answerCode || "";
    copyToClipboard(code).then((ok) => {
      if (!ok) return;
      copyAnswerBtn.textContent = "已复制";
      copyAnswerBtn.classList.add("is-copied");
      window.setTimeout(() => {
        copyAnswerBtn.textContent = "复制代码";
        copyAnswerBtn.classList.remove("is-copied");
      }, 1600);
    });
  });

  applyAnswerBtn?.addEventListener("click", () => {
    const lesson = getCurrentLesson();
    if (!lesson?.answerCode) return;
    codeEditor.value = lesson.answerCode;
    codeEditor.scrollTop = 0;
    codeEditor.scrollLeft = 0;
    syncEditorChrome(codeEditor, editorLines);
    saveEditorChange();
    setConsole("", "已填入参考实现");
    setAnswerDrawer(false);
    focusEditor();
  });

  showAnswer.addEventListener("click", () => {
    setAnswerDrawer(!answerDrawer.classList.contains("is-open"));
  });
  closeAnswer.addEventListener("click", () => {
    setAnswerDrawer(false);
    showAnswer.focus({ preventScroll: true });
  });

  document.querySelector("#clearConsole").addEventListener("click", () => {
    cancelRun();
    setRunFeedback();
    setConsole("", "已清空");
  });

  document.querySelector("#clearStdin").addEventListener("click", () => {
    stdinInput.value = "";
    focusStdinInput.value = "";
  });

  focusStdinInput.addEventListener("input", () => {
    stdinInput.value = focusStdinInput.value;
  });

  resetChapter?.addEventListener("click", () => {
    const lesson = getCurrentLesson();
    if (!lesson || resetChapter.hidden) return;
    openConfirmSheet({
      title: "恢复本章初始代码",
      description: "当前在编辑器中的修改将被替换为本章初始模板，此操作无法撤销。",
      confirmLabel: "确认恢复",
      onConfirm: performChapterReset,
      opener: resetChapter
    });
  });

  nextLessonButton.addEventListener("click", () => {
    const lessonIndex = Number(nextLessonButton.dataset.lessonIndex || -1);
    if (Number.isInteger(lessonIndex) && lessonIndex >= 0 && !isLessonLocked(lessonIndex)) {
      loadLesson(lessonIndex);
    }
  });

  resetProgress.addEventListener("click", () => {
    if (resetProgress.disabled) return;
    openConfirmSheet({
      title: "重置学习进度",
      description: `将清空全部 ${totalLessons} 章的完成记录与本地代码草稿，并回到第 1 章。此操作无法撤销。`,
      confirmLabel: "确认重置",
      onConfirm: performProgressReset,
      opener: resetProgress
    });
  });

  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    toggleThemeSmoothly(currentTheme === "dark" ? "light" : "dark");
    syncAnswerDrawerBounds();
  });

  window.addEventListener("resize", syncAnswerDrawerBounds);
  new IntersectionObserver(renderBackToCode).observe(codeEditor);
  compactLayout.addEventListener("change", renderBackToCode);
  window.visualViewport?.addEventListener("resize", renderBackToCode);
  window.addEventListener("focus", () => draftStore.retry());
  window.addEventListener("storage", (event) => {
    if (event.key === "pursuing-coding.theme") {
      setTheme(event.newValue === "dark" ? "dark" : "light");
      syncAnswerDrawerBounds();
      return;
    }
    if ([null, resetStorageKey, progressStorageKey].includes(event.key) && refreshStoredProgress()) {
      renderTestCases();
      updateProjectBridge();
      updateResetButtonState();
    }
    if (event.key === null || event.key === draftStore.sharedKey) {
      renderDraftFeedback();
      updateResetButtonState();
    }
  });
}

function boot() {
  initFocusModality();
  if (totalLessons === 0) {
    lessonArticle.innerHTML = "<h1>课程资源没有加载</h1><p>请确认 course-data.js 已随页面发布。</p>";
    return;
  }

  const shortcutHint = document.querySelector("#footerShortcuts");
  if (shortcutHint) {
    const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
    shortcutHint.textContent = isApple
      ? "⌘+Enter 运行 · ⇧⌘+Enter 提交 · ⌘+/ 注释"
      : "Ctrl+Enter 运行 · Ctrl+Shift+Enter 提交 · Ctrl+/ 注释";
  }

  document.querySelector("#runnerNotice").hidden = usesLocalRunner;
  if (backHall && usesLocalRunner) backHall.href = "https://pursuing-coding.github.io/";
  setRailCollapsed(document.documentElement.dataset.rail === "collapsed", { persist: false, animate: false });
  setTheme(readStoredTheme());
  renderProgress();
  let resume = 0;
  try {
    const saved = lessons.findIndex(lesson => String(lesson.id) === localStorage.getItem(lastLessonStorageKey));
    if (saved >= 0 && !isLessonLocked(saved)) resume = saved;
  } catch {}
  loadLesson(resume);
  bindEvents();
  draftStore.retry();
  syncAnswerDrawerBounds();
}

document.addEventListener("DOMContentLoaded", boot);
