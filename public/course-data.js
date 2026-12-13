// Browser exercises use C++17. Every sample is also run by the local compiler check.
(() => {
  const sumLoop = `int sumTo(int n) {
    int total = 0;
    for (int i = 1; i <= n; ++i) {
        total += i;
    }
    return total;
}`;

  const scoreParser = String.raw`bool parseScore(const std::string& token, int& score) {
    const char* end = token.data() + token.size();
    const auto [next, error] = std::from_chars(token.data(), end, score);
    return error == std::errc{} && next == end && score >= 0 && score <= 100;
}`;

  const readScores = String.raw`bool readScores(std::istream& input, std::vector<int>& scores) {
    std::string token;
    while (input >> token) {
        int score = 0;
        if (!parseScore(token, score)) {
            return false;
        }
        scores.push_back(score);
    }
    return input.eof() && !input.bad();
}`;

  window.CPP_LESSONS = [
    {
      id: 1,
      title: "第一段 C++ 程序",
      difficulty: "基础",
      estimatedMinutes: 8,
      goals: ["找到程序入口 main", "用 cout 输出文字并换行", "先运行，再核对输出"],
      hint: "把文字放进双引号。cout 后的 << 可以连续接上文字和换行。",
      sources: [
        { title: "cppreference: std::cout", url: "https://en.cppreference.com/w/cpp/io/cout" },
        { title: "cppreference: main 函数", url: "https://en.cppreference.com/w/cpp/language/main_function" }
      ],
      tutorial: `### 先认识程序的三部分

- \`#include <iostream>\` 让程序能使用标准输入和输出。
- \`int main()\` 是程序入口。花括号内的语句按顺序执行。
- \`return 0;\` 表示正常结束。每条语句末尾写英文分号。

\`\`\`cpp
std::cout << "你好，世界！" << '\\n';
\`\`\`

先改一句文字再运行一次，观察输出如何变化。浏览器会先把源码编译成程序。少写一个分号时，编译器会报错，可以点「定位第 … 行」回到代码。

### 实战挑战

在 TODO 处补一条输出语句。输出下面这一行，核对大小写、空格和标点。

\`\`\`text
Hello, C++ World!
\`\`\``,
      starterCode: `#include <iostream>

int main() {
    // TODO: 输出 Hello, C++ World!

    return 0;
}
`,
      answerCode: String.raw`#include <iostream>

int main() {
    std::cout << "Hello, C++ World!" << '\n';
    return 0;
}
`,
      testCases: [{ id: "default", title: "默认样例", stdin: "", expectedOutput: "Hello, C++ World!" }]
    },
    {
      id: 2,
      revisedTask: true,
      title: "变量、类型与输入",
      difficulty: "基础",
      estimatedMinutes: 12,
      goals: ["用 string、int 和 double 保存数据", "用 cin 读取以空白分隔的值", "计算并输出变量"],
      hint: "输入的顺序与变量的顺序一致。乘法用 *，输出时可用 << 依次连接名称、冒号和金额。",
      sources: [
        { title: "cppreference: std::cin", url: "https://en.cppreference.com/w/cpp/io/cin" },
        { title: "cppreference: std::string", url: "https://en.cppreference.com/w/cpp/string/basic_string" }
      ],
      tutorial: `### 输入里的值放到哪里

\`std::string\` 保存文字，\`int\` 保存整数，\`double\` 可以保存小数。变量要先声明，才能读进或修改它的值。\`int\` 与 \`double\` 相乘时会自动提升为 \`double\`，保留小数精度。

\`\`\`cpp
std::string city;
int temperature = 0;
std::cin >> city >> temperature;
std::cout << city << ": " << temperature << '\\n';
\`\`\`

把 \`Oslo 7\` 填到标准输入区。空格和换行都能分隔两个值。要使用 \`std::string\`，在开头包含 \`<string>\`。另外在标准 C++ 中，\`main\` 函数末尾如果省略 \`return 0;\`，编译器也会自动按正常退出处理。

### 实战挑战

读入商品名、件数和单价，输出 \`商品名: 总价\`。商品名是一段无空格的文字，件数和单价非负。按默认格式输出金额。

\`\`\`text
输入  tea 3 2.5
输出  tea: 7.5
\`\`\``,
      starterCode: `#include <iostream>
#include <string>

int main() {
    std::string item;
    int quantity = 0;
    double price = 0.0;
    // TODO: 读取三个值，计算并输出总价。
}
`,
      answerCode: String.raw`#include <iostream>
#include <string>

int main() {
    std::string item;
    int quantity = 0;
    double price = 0.0;
    std::cin >> item >> quantity >> price;
    std::cout << item << ": " << quantity * price << '\n';
}
`,
      testCases: [
        { id: "purchase-decimal", title: "小数单价", stdin: "tea 3 2.5", expectedOutput: "tea: 7.5" },
        { id: "purchase-zero", title: "0 件商品", stdin: "book 0 19", expectedOutput: "book: 0" },
        { id: "purchase-lines", title: "分行输入", stdin: "pen\n4\n3", expectedOutput: "pen: 12" }
      ]
    },
    {
      id: 3,
      revisedTask: true,
      title: "条件判断与边界",
      difficulty: "基础",
      estimatedMinutes: 12,
      goals: ["用比较运算得到真假结果", "用 if / else if 选择分支", "检查输入与临界值"],
      hint: "先处理读入失败或超出范围，再判断是否达到 60。用 >= 把临界值算进去。",
      sources: [
        { title: "cppreference: if 语句", url: "https://en.cppreference.com/w/cpp/language/if" },
        { title: "cppreference: 逻辑运算符", url: "https://en.cppreference.com/w/cpp/language/operator_logical" }
      ],
      tutorial: `### 先检查，再分类

\`if\` 只在条件为真时执行括号后的代码块。需要从多个结果中选一个时，按优先顺序写 \`if\`、\`else if\` 和 \`else\`。

\`\`\`cpp
if (temperature < 0) {
    std::cout << "freezing\\n";
} else {
    std::cout << "above\\n";
}
\`\`\`

\`!(std::cin >> score)\` 表示整数读取失败，例如输入是 \`abc\`。用 \`||\` 表示任一条件成立即可；且由于短路求值（从左到右只要已能确定为真就不再继续判断），把 \`!(std::cin >> score)\` 写在最前面就能避免对未成功读入的值做范围比较。条件判断还可以配合提前 \`return\`，先结束异常情况。

### 实战挑战

从标准输入读取一个整数成绩。读取失败或成绩不在 0 到 100 之间时输出 \`invalid\`。合法成绩达到 60 时输出 \`pass\`，其余输出 \`fail\`。第 11 章会进一步检查整项格式，例如拒绝 \`72abc\`。

\`\`\`text
输入  60
输出  pass
\`\`\``,
      starterCode: `#include <iostream>

int main() {
    int score = 0;
    if (!(std::cin >> score)) {
        // TODO: 读取失败。
        return 0;
    }
    // TODO: 检查范围，再判断是否及格。
}
`,
      answerCode: String.raw`#include <iostream>

int main() {
    int score = 0;
    if (!(std::cin >> score) || score < 0 || score > 100) {
        std::cout << "invalid\n";
    } else if (score >= 60) {
        std::cout << "pass\n";
    } else {
        std::cout << "fail\n";
    }
}
`,
      testCases: [
        { id: "grade-threshold", title: "刚好 60", stdin: "60", expectedOutput: "pass" },
        { id: "grade-below", title: "未及格", stdin: "59", expectedOutput: "fail" },
        { id: "grade-min", title: "最低合法成绩", stdin: "0", expectedOutput: "fail" },
        { id: "grade-max", title: "最高合法成绩", stdin: "100", expectedOutput: "pass" },
        { id: "grade-negative", title: "负数", stdin: "-1", expectedOutput: "invalid" },
        { id: "grade-out-of-range", title: "超出范围", stdin: "101", expectedOutput: "invalid" },
        { id: "grade-invalid-input", title: "文字输入", stdin: "abc", expectedOutput: "invalid" }
      ]
    },
    {
      id: 4,
      revisedTask: true,
      title: "循环与函数",
      difficulty: "基础",
      estimatedMinutes: 14,
      goals: ["读懂 for 的起点、终点和步长", "用变量累积结果", "把计算写成有返回值的函数"],
      hint: "给总和一个初始值。手算 n = 2，确认循环是否包含最后一项；n = 0 时应跳过整个循环。",
      sources: [
        { title: "cppreference: for 循环", url: "https://en.cppreference.com/w/cpp/language/for" },
        { title: "cppreference: 函数声明与定义", url: "https://en.cppreference.com/w/cpp/language/function" }
      ],
      tutorial: `### 让一段操作执行多次

下面的循环会输出 1、2、3，各占一行。先设置 \`i\`，每轮先判断条件，做完再执行 \`++i\`。

\`\`\`cpp
for (int i = 1; i <= 3; ++i) {
    std::cout << i << '\\n';
}
\`\`\`

一个函数可以接收参数并返回结果。例如 \`int doubleValue(int x) { return x * 2; }\`。本题让 \`main\` 负责输入输出，\`sumTo\` 只负责计算。

### 实战挑战

完善 \`sumTo(n)\`，返回 1 到 n 的整数和。输入范围是 0 到 1000。输入 5 时输出 15，输入 0 时输出 0。

\`\`\`text
输入  5
输出  15
\`\`\``,
      starterCode: String.raw`#include <iostream>

int sumTo(int n) {
    // TODO: 计算 1 到 n 的总和。
    return 0;
}

int main() {
    int n = 0;
    std::cin >> n;
    std::cout << sumTo(n) << '\n';
}
`,
      answerCode: String.raw`#include <iostream>

${sumLoop}

int main() {
    int n = 0;
    std::cin >> n;
    std::cout << sumTo(n) << '\n';
}
`,
      testCases: [
        { id: "loop-ten", title: "n = 10", stdin: "10", expectedOutput: "55" },
        { id: "loop-five", title: "n = 5", stdin: "5", expectedOutput: "15" },
        { id: "loop-zero", title: "n = 0", stdin: "0", expectedOutput: "0" },
        { id: "loop-one", title: "n = 1", stdin: "1", expectedOutput: "1" }
      ]
    },
    {
      id: 5,
      revisedTask: true,
      title: "用 vector 存一组数据",
      difficulty: "基础",
      estimatedMinutes: 14,
      goals: ["用 push_back 添加值", "用范围 for 遍历容器", "在空集合上验证结果"],
      hint: "先读取并保存每个数。用另一个循环比较每个数和 0，满足条件时增加计数。",
      sources: [
        { title: "cppreference: std::vector", url: "https://en.cppreference.com/w/cpp/container/vector" },
        { title: "cppreference: 范围 for 循环", url: "https://en.cppreference.com/w/cpp/language/range-for" }
      ],
      tutorial: `### 把多个值放在一起

\`std::vector<int>\` 能保存一组整数。用 \`push_back\` 把元素追加到末尾，\`size()\` 读出元素数，\`empty()\` 检查是否为空。

\`\`\`cpp
std::vector<int> values{4, 2};
values.push_back(7);
for (int value : values) {
    std::cout << value << '\\n';
}
\`\`\`

范围 \`for\` 每轮取出一个元素，空容器会执行零轮。容器离开作用域时，它负责释放自己占用的资源。

### 实战挑战

读入数量 n（0–100），再读 n 个整数存进 \`vector\`。遍历容器，输出其中正数的个数。0 不算正数。

\`\`\`text
输入  5 -2 0 3 -1 8
输出  2
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <vector>

int main() {
    int count = 0;
    std::cin >> count;
    std::vector<int> values;
    // TODO: 读 count 个整数并存起来。

    int positiveCount = 0;
    // TODO: 遍历 values 统计正数。
    std::cout << positiveCount << '\n';
}
`,
      answerCode: String.raw`#include <iostream>
#include <vector>

int main() {
    int count = 0;
    std::cin >> count;
    std::vector<int> values;
    for (int i = 0; i < count; ++i) {
        int value = 0;
        std::cin >> value;
        values.push_back(value);
    }

    int positiveCount = 0;
    for (int value : values) {
        if (value > 0) {
            ++positiveCount;
        }
    }
    std::cout << positiveCount << '\n';
}
`,
      testCases: [
        { id: "vector-mixed", title: "正负数和零", stdin: "5\n-2 0 3 -1 8", expectedOutput: "2" },
        { id: "vector-empty", title: "空集合", stdin: "0", expectedOutput: "0" },
        { id: "vector-none", title: "没有正数", stdin: "3\n-1 0 -5", expectedOutput: "0" },
        { id: "vector-all", title: "全是正数", stdin: "3\n2 1 2", expectedOutput: "3" }
      ]
    },
    {
      id: 6,
      revisedTask: true,
      title: "独立练习 · 购物小票",
      difficulty: "进阶",
      estimatedMinutes: 20,
      goals: ["从空白 main 分步实现", "用条件过滤无效条目", "用整数分计算金额"],
      hint: "先只读和打印一条商品。再用循环处理多条，用 continue 跳过无效记录。每条合法记录的金额加入总价。",
      sources: [
        { title: "cppreference: continue 语句", url: "https://en.cppreference.com/w/cpp/language/continue" },
        { title: "cppreference: 基本整数类型", url: "https://en.cppreference.com/w/cpp/language/types" }
      ],
      tutorial: `### 从一条记录开始

先把一条商品正确读进来，再把这段读取放进循环：

- 先读总条数 \`count\`，在循环外初始化 \`long long total = 0;\`（单位用「分」，避免浮点数舍入误差，也足够容纳较大金额）。
- 每轮读取一条 \`item quantity cents\`，若 \`quantity <= 0 || cents < 0\` 就用 \`continue\` 直接跳过本轮。
- 计算当条小计并累加到 \`total\`，按 \`名称: 小计\` 立即输出；循环结束后再输出 \`total: 总价\`。

手算两条商品各自的小计，再到运行面板自测。把一条商品的数量改成 0，看看程序是否跳过它。

### 实战挑战

从空白 \`main\` 写一个购物小票程序。先读记录数 n（0–100），再读 n 条 \`商品名 件数 单价\`。商品名不含空格，后两个值是绝对值不超过 10000 的整数。

件数须大于 0，单价须大于等于 0。跳过不合规则的记录。按原来顺序为每条合法记录输出 \`名称: 小计\`，末尾输出 \`total: 总价\`（单位都是分）。没有合法记录时只输出 \`total: 0\`。

\`\`\`text
输入
3
tea 2 350
pen 0 120
book 1 990

输出
tea: 700
book: 990
total: 1690
\`\`\``,
      starterCode: `#include <iostream>
#include <string>

int main() {
}
`,
      answerCode: String.raw`#include <iostream>
#include <string>

int main() {
    int count = 0;
    std::cin >> count;

    long long total = 0;
    for (int i = 0; i < count; ++i) {
        std::string item;
        int quantity = 0;
        long long cents = 0;
        std::cin >> item >> quantity >> cents;
        if (quantity <= 0 || cents < 0) {
            continue;
        }
        const long long subtotal = quantity * cents;
        total += subtotal;
        std::cout << item << ": " << subtotal << '\n';
    }
    std::cout << "total: " << total << '\n';
}
`,
      testCases: [
        { id: "receipt-mixed", title: "正常与跳过", stdin: "3\ntea 2 350\npen 0 120\nbook 1 990", expectedOutput: "tea: 700\nbook: 990\ntotal: 1690" },
        { id: "receipt-empty", title: "没有商品", stdin: "0", expectedOutput: "total: 0" },
        { id: "receipt-free", title: "赠品与负单价", stdin: "3\ncoupon 1 0\nfault 2 -90\npen 2 99", expectedOutput: "coupon: 0\npen: 198\ntotal: 198" },
        { id: "receipt-repeat", title: "重复商品保留顺序", stdin: "3\npen 1 100\nbook 1 199\npen 2 100", expectedOutput: "pen: 100\nbook: 199\npen: 200\ntotal: 499" },
        { id: "receipt-invalid", title: "全应跳过", stdin: "2\nbook -1 100\npen 1 -1", expectedOutput: "total: 0" },
      ]
    },
    {
      id: 7,
      revisedTask: true,
      title: "引用、const 与拆分函数",
      difficulty: "进阶",
      estimatedMinutes: 16,
      goals: ["用 T& 修改调用者的数据", "用 const T& 读取容器", "给两段逻辑分别起名"],
      hint: "修改元素时，范围 for 也要用引用。先处理上限，再另写一个只读函数求和。",
      sources: [
        { title: "cppreference: 引用声明", url: "https://en.cppreference.com/w/cpp/language/reference" },
        { title: "cppreference: const 限定符", url: "https://en.cppreference.com/w/cpp/language/cv" }
      ],
      tutorial: `### 谁会看到变化

\`int& value\` 是现有整数的别名。函数参数写成引用后，赋值会直接修改调用者的值；而只读大型对象或容器时，用 \`const std::vector<int>&\` 既避免复制，又能防止误修改。

\`\`\`cpp
void replaceWithZero(int& value) { value = 0; }
int sumAll(const std::vector<int>& items) { /* 只读遍历 */ return 0; }
\`\`\`

范围 \`for\` 中同样如此。\`for (int value : values)\` 读出一份副本；\`for (int& value : values)\` 让每一轮直接绑定到原元素。

### 实战挑战

实现 \`capScores(scores, limit)\`，把超过上限的元素改成上限。再实现 \`totalScores(scores)\`，返回修改后的总和，空集合返回 0。输入依次是数量 n（0–100）、上限和 n 个成绩。上限与成绩都在 0–100 之间。

\`\`\`text
输入  3 80 60 92 80
输出  220
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <vector>

void capScores(std::vector<int>& scores, int limit) {
    // TODO: 修改超过上限的值。
}

int totalScores(const std::vector<int>& scores) {
    // TODO: 计算总和。
    return 0;
}

int main() {
    int count = 0;
    int limit = 0;
    std::cin >> count >> limit;
    std::vector<int> scores(count);
    for (int& score : scores) {
        std::cin >> score;
    }
    capScores(scores, limit);
    std::cout << totalScores(scores) << '\n';
}
`,
      answerCode: String.raw`#include <iostream>
#include <vector>

void capScores(std::vector<int>& scores, int limit) {
    for (int& score : scores) {
        if (score > limit) {
            score = limit;
        }
    }
}

int totalScores(const std::vector<int>& scores) {
    int total = 0;
    for (int score : scores) {
        total += score;
    }
    return total;
}

int main() {
    int count = 0;
    int limit = 0;
    std::cin >> count >> limit;
    std::vector<int> scores(count);
    for (int& score : scores) {
        std::cin >> score;
    }
    capScores(scores, limit);
    std::cout << totalScores(scores) << '\n';
}
`,
      testCases: [
        { id: "references-mixed", title: "部分超过上限", stdin: "3 80\n60 92 80", expectedOutput: "220" },
        { id: "references-unchanged", title: "全部在范围内", stdin: "3 90\n89 70 90", expectedOutput: "249" },
        { id: "references-all", title: "全部归零", stdin: "2 0\n88 60", expectedOutput: "0" },
        { id: "references-empty", title: "没有成绩", stdin: "0 90", expectedOutput: "0" }
      ]
    },
    {
      id: 8,
      revisedTask: true,
      title: "类与封装",
      difficulty: "进阶",
      estimatedMinutes: 16,
      goals: ["用 private 保护内部状态", "在 public 方法中维护规则", "区分修改与只读操作"],
      hint: "add 先检查成绩范围。通过检查后，一起更新已录条数和总分。",
      sources: [
        { title: "cppreference: 类（class）", url: "https://en.cppreference.com/w/cpp/language/class" },
        { title: "cppreference: 成员访问控制", url: "https://en.cppreference.com/w/cpp/language/access" }
      ],
      tutorial: `### 让类统一维护记录规则

\`private\` 放内部数据，\`public\` 放调用者可以使用的方法。例如 \`book.add(85)\` 由对象自己决定是否接受成绩；两个内部字段必须同步更新时，让同一个方法一起维护它们，避免状态不一致。

\`\`\`cpp
class Counter {
private:
    int n = 0;
public:
    void inc() { ++n; }
    int value() const { return n; }
};
\`\`\`

成员函数结尾的 \`const\` 表示它不会修改对象里的普通数据成员，适合用来写只读查询方法。可以把检查、计算和打印职责分开，由 \`main\` 负责最终打印结果。

### 实战挑战

完善 \`ScoreBook\`。读 n（0–100）和 n 个整数成绩，逐条调用 \`add\`。只接受 0 到 100，输出 \`有效条数 总分\`，两项之间一个空格。

\`\`\`text
输入  4 0 100 -1 72
输出  3 172
\`\`\``,
      extra: `### 可选 · 继承与虚函数

当几种对象需要通过同一种接口调用，但各自实现不同，可以使用虚函数。试着把下面的完整程序存到本机运行，观察基类引用调用了哪一个实现。通过基类指针销毁派生对象时，要把基类的析构函数声明为 \`virtual\`。

\`\`\`cpp
#include <iostream>

struct Report {
    virtual ~Report() = default;
    virtual const char* label() const { return "report"; }
};
struct GradeReport : Report {
    const char* label() const override { return "grades"; }
};

int main() {
    GradeReport report;
    const Report& view = report;
    std::cout << view.label() << '\\n';
}
\`\`\``,
      starterCode: String.raw`#include <iostream>

class ScoreBook {
private:
    int count = 0;
    int total = 0;

public:
    void add(int score) {
        // TODO: 有效成绩才入账。
    }

    int size() const {
        return count;
    }

    int sum() const {
        return total;
    }
};

int main() {
    int count = 0;
    std::cin >> count;
    ScoreBook book;
    for (int i = 0; i < count; ++i) {
        int score = 0;
        std::cin >> score;
        book.add(score);
    }
    std::cout << book.size() << ' ' << book.sum() << '\n';
}
`,
      answerCode: String.raw`#include <iostream>

class ScoreBook {
private:
    int count = 0;
    int total = 0;

public:
    void add(int score) {
        if (score < 0 || score > 100) {
            return;
        }
        ++count;
        total += score;
    }

    int size() const {
        return count;
    }

    int sum() const {
        return total;
    }
};

int main() {
    int count = 0;
    std::cin >> count;
    ScoreBook book;
    for (int i = 0; i < count; ++i) {
        int score = 0;
        std::cin >> score;
        book.add(score);
    }
    std::cout << book.size() << ' ' << book.sum() << '\n';
}
`,
      testCases: [
        { id: "scorebook-mixed", title: "只录入合法值", stdin: "4\n0 100 -1 72", expectedOutput: "3 172" },
        { id: "scorebook-empty", title: "没有记录", stdin: "0", expectedOutput: "0 0" },
        { id: "scorebook-invalid", title: "全部超出范围", stdin: "2\n-2 120", expectedOutput: "0 0" },
        { id: "scorebook-zero", title: "零分也是一条记录", stdin: "1\n0", expectedOutput: "1 0" }
      ]
    },
    {
      id: 9,
      revisedTask: true,
      title: "map 与词频统计",
      difficulty: "进阶",
      estimatedMinutes: 16,
      goals: ["用 map 建立键值对应", "累加同一个键的次数", "用结构化绑定读出键和值"],
      hint: "counts[word] 在第一次访问这个词时会创建一个从 0 开始的计数。",
      sources: [
        { title: "cppreference: std::map", url: "https://en.cppreference.com/w/cpp/container/map" },
        { title: "cppreference: 结构化绑定 (C++17)", url: "https://en.cppreference.com/w/cpp/language/structured_binding" }
      ],
      tutorial: `### 根据名称找到对应数据

\`std::map<std::string, int>\` 把文字和整数对应起来，并按键排序。下标访问 \`price["tea"]\` 在键不存在时也会建立条目。对 \`int\` 来说，初始值为 0。

\`\`\`cpp
std::map<std::string, int> price{{"tea", 350}, {"pen", 120}};
for (const auto& [item, cents] : price) {
    std::cout << item << ": " << cents << '\\n';
}
\`\`\`

\`[item, cents]\` 是 C++17 的结构化绑定。在这个循环里，它分别为键和值命名。用 \`const auto&\` 可以在遍历时读它们，省去复制。

### 实战挑战

读 n（0–100）和 n 个以空白分隔的小写英文单词。输出每个词和出现次数，每行格式为 \`词: 次数\`，按词排序。n 为 0 时输出为空。

\`\`\`text
输入  4 cpp stl cpp map
输出
cpp: 2
map: 1
stl: 1
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <map>
#include <string>

int main() {
    int count = 0;
    std::cin >> count;
    std::map<std::string, int> counts;
    for (int i = 0; i < count; ++i) {
        std::string word;
        std::cin >> word;
        // TODO: 把这个词的计数加一。
    }

    // TODO: 遍历并输出。
}
`,
      answerCode: String.raw`#include <iostream>
#include <map>
#include <string>

int main() {
    int count = 0;
    std::cin >> count;
    std::map<std::string, int> counts;
    for (int i = 0; i < count; ++i) {
        std::string word;
        std::cin >> word;
        ++counts[word];
    }
    for (const auto& [word, times] : counts) {
        std::cout << word << ": " << times << '\n';
    }
}
`,
      testCases: [
        { id: "wordfreq-sample", title: "出现重复", stdin: "4\ncpp stl cpp map", expectedOutput: "cpp: 2\nmap: 1\nstl: 1" },
        { id: "wordfreq-sorted", title: "按词排序", stdin: "3\nzoo apple lemon", expectedOutput: "apple: 1\nlemon: 1\nzoo: 1" },
        { id: "wordfreq-repeat", title: "多次重复", stdin: "5\nnote pen pen note note", expectedOutput: "note: 3\npen: 2" },
        { id: "wordfreq-empty", title: "没有单词", stdin: "0", expectedOutput: "" }
      ]
    },
    {
      id: 10,
      revisedTask: true,
      title: "独立练习 · 库存流水",
      difficulty: "挑战",
      estimatedMinutes: 25,
      goals: ["按顺序处理具有状态的输入", "拒绝让库存为负的操作", "用多组输入验证完整程序"],
      hint: "在 map 里拿到当前库存，用当前库存加上变动量。先判断结果，合法时再把新库存写回去。",
      sources: [
        { title: "cppreference: std::map::operator[]", url: "https://en.cppreference.com/w/cpp/container/map/operator_at" }
      ],
      tutorial: `### 每条流水都基于上一条的结果

把程序拆成三个动作。先读取一条变动，再检查它是否允许，最后决定要不要改库存。处理完所有变动，才遍历库存输出。

手算同一商品的三条变动 \`+5、-7、-2\`。第一次留下 5，第二次被拒绝，第三次应在 5 的基础上扣减。再试「恰好扣到 0」和「从未有库存的商品」。

### 实战挑战

从空白 \`main\` 写库存工具。初始库存全为 0。读 n（0–100）和 n 条 \`商品名 变动量\`，名称为小写英文单词，变动量为 -10000 到 10000 的整数。正数入库，负数出库，0 保持原样。

如果某笔变动会让库存低于 0，拒绝这笔操作并把拒绝次数加 1。按商品名顺序输出所有库存大于 0 的 \`名称: 数量\`，末尾输出 \`rejected: 次数\`。

\`\`\`text
输入
4
tea 7
pen -1
tea -2
pen 3

输出
pen: 3
tea: 5
rejected: 1
\`\`\``,
      starterCode: `#include <iostream>
#include <map>
#include <string>

int main() {
}
`,
      answerCode: String.raw`#include <iostream>
#include <map>
#include <string>

int main() {
    int count = 0;
    std::cin >> count;
    std::map<std::string, int> stock;
    int rejected = 0;
    for (int i = 0; i < count; ++i) {
        std::string item;
        int change = 0;
        std::cin >> item >> change;
        int& quantity = stock[item];
        if (quantity + change < 0) {
            ++rejected;
        } else {
            quantity += change;
        }
    }
    for (const auto& [item, amount] : stock) {
        if (amount > 0) {
            std::cout << item << ": " << amount << '\n';
        }
    }
    std::cout << "rejected: " << rejected << '\n';
}
`,
      testCases: [
        { id: "stock-sample", title: "多种商品", stdin: "4\ntea 7\npen -1\ntea -2\npen 3", expectedOutput: "pen: 3\ntea: 5\nrejected: 1" },
        { id: "stock-empty", title: "没有流水", stdin: "0", expectedOutput: "rejected: 0" },
        { id: "stock-zero", title: "恰好清空库存", stdin: "3\npen 10\npen -10\ntea 0", expectedOutput: "rejected: 0" },
        { id: "stock-reject", title: "拒绝后库存原样", stdin: "3\nbook 5\nbook -7\nbook -2", expectedOutput: "book: 3\nrejected: 1" },
        { id: "stock-repeated", title: "连续拒绝", stdin: "2\nbook -1\nbook -2", expectedOutput: "rejected: 2" }
      ]
    },
    {
      id: 11,
      revisedTask: true,
      title: "从标准输入读到文件",
      difficulty: "进阶",
      estimatedMinutes: 20,
      goals: ["用 istream 接收不同来源的数据", "区分读完、坏数据和读文件失败", "在本机把输入文件交给程序"],
      hint: "每轮先读一个字符串，再用提供的 parseScore 检查它。成功才存入成绩，失败立即返回 false。",
      sources: [
        { title: "cppreference: std::basic_ifstream", url: "https://en.cppreference.com/w/cpp/io/basic_ifstream" },
        { title: "cppreference: std::from_chars", url: "https://en.cppreference.com/w/cpp/utility/from_chars" }
      ],
      tutorial: `### 同一个函数，不同的输入来源

\`std::cin\` 和 \`std::ifstream\` 都能交给接收 \`std::istream&\` 的函数。浏览器用标准输入测试；在本机可以先试 \`./practice < scores.txt\`，再用 \`std::ifstream\` 直接打开文件。

下面是本机的用法。把 \`#include <fstream>\` 加到源码开头，再把这个片段放进 \`main\`。先检查文件能否打开，然后把 \`file\` 交给原来的 \`readScores\`。

\`\`\`cpp
std::ifstream file("scores.txt");
if (!file) {
    std::cerr << "无法打开 scores.txt\\n";
    return 1;
}
\`\`\`

逐个读字符串有助于发现 \`72abc\` 这种混合内容。现成的 \`parseScore\` 用 \`std::from_chars\` 转整数，同时确认整个字符串都被读完。文件对象离开作用域时会自动关闭文件。这种让对象负责释放资源的写法也叫 RAII。

### 实战挑战

补全 \`readScores(input, scores)\`。输入是以空白分隔的成绩，每项应是 0 到 100 的整数，无需输入总条数。任何一项非法就返回 \`false\`；成功时把每项追加到容器。空输入合法。起始代码已处理流错误和最终输出。

\`\`\`text
输入  90 62 100
输出  read: 3
\`\`\``,
      extra: `### 可选 · 所有权与移动

\`vector\` 和文件流已经会管理自己的资源。确实需要独占一个动态对象时，可以用 \`std::unique_ptr\`。\`std::move\` 允许调用移动构造，把所有权交给下一个对象。下面的 \`first\` 移动后为空。

\`\`\`cpp
#include <iostream>
#include <memory>
#include <utility>

int main() {
    auto first = std::make_unique<int>(42);
    auto second = std::move(first);
    std::cout << std::boolalpha << (first == nullptr) << '\\n';
    std::cout << *second << '\\n';
}
\`\`\``,
      starterCode: String.raw`#include <charconv>
#include <iostream>
#include <string>
#include <vector>

${scoreParser}

bool readScores(std::istream& input, std::vector<int>& scores) {
    std::string token;
    while (input >> token) {
        // TODO: 把通过检查的成绩存进 scores，否则返回 false。
    }
    return input.eof() && !input.bad();
}

int main() {
    std::vector<int> scores;
    if (!readScores(std::cin, scores)) {
        std::cout << "invalid\n";
    } else {
        std::cout << "read: " << scores.size() << '\n';
    }
}
`,
      answerCode: String.raw`#include <charconv>
#include <iostream>
#include <string>
#include <vector>

${scoreParser}

${readScores}

int main() {
    std::vector<int> scores;
    if (!readScores(std::cin, scores)) {
        std::cout << "invalid\n";
    } else {
        std::cout << "read: " << scores.size() << '\n';
    }
}
`,
      testCases: [
        { id: "stream-multiple", title: "分行读取", stdin: "90\n62\n100", expectedOutput: "read: 3" },
        { id: "stream-empty", title: "空输入", stdin: "", expectedOutput: "read: 0" },
        { id: "stream-trailing", title: "成绩后混有文字", stdin: "90 72abc", expectedOutput: "invalid" },
        { id: "stream-range", title: "出现越界值", stdin: "0 101", expectedOutput: "invalid" },
        { id: "stream-negative", title: "负成绩", stdin: "60\n-1", expectedOutput: "invalid" },
        { id: "stream-overflow", title: "超大整数", stdin: "99999999999999999999", expectedOutput: "invalid" }
      ]
    },
    {
      id: 12,
      revisedTask: true,
      title: "写一个会失败的测试",
      difficulty: "进阶",
      estimatedMinutes: 18,
      goals: ["准备输入和预期结果", "让测试发现临界值错误", "理解如何把函数和测试拆成文件"],
      hint: "60 刚好及格。写测试时要根据题目规则确定预期值，再和函数实际返回的值比较。",
      sources: [
        { title: "ISO C++ Core Guidelines", url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines" }
      ],
      tutorial: `### 先确定预期，再运行代码

一个小测试包含**输入数据**、**手动算出的预期结果**与**相等比较**。测试失败时，先核对是预期值写错，还是函数实现违背了边界条件：

\`\`\`cpp
void checkSum(int n, int expected) {
    std::cout << (sumTo(n) == expected ? "PASS" : "FAIL") << '\\n';
}
\`\`\`

可以先把测试和函数放在同一文件。本机项目会将声明放在头文件、函数实现放在源文件。测试程序和正式程序各有一个 \`main\`，编译测试时只链接测试入口和共用的实现。

### 实战挑战

修正 \`countPassing\` 中故意留下的临界值错误，60 分算及格。再完成 \`reportCheck\`，用 \`countPassing\` 的实际返回值与预期值比较，输出 \`PASS\` 或 \`FAIL\`。

输入依次是成绩数 n（0–100）、n 个合法成绩，以及预期的及格人数。程序应在预期值错误时输出 \`FAIL\`。

\`\`\`text
输入  3 59 60 100 2
输出  PASS
\`\`\``,
      extra: `### 可选 · 模板与多线程

**函数模板**适合逻辑相同、类型不同的操作。用同一个 \`repeat\` 处理整数和字符串，编译器会从实参推导 \`T\`。

\`\`\`cpp
#include <iostream>
#include <string>

template <typename T>
T repeat(const T& value) {
    return value + value;
}

int main() {
    std::cout << repeat(4) << '\\n';
    std::cout << repeat(std::string{"go"}) << '\\n';
}
\`\`\`

**线程**适合需要并行处理的任务。多个线程同时修改同一普通整数可能产生数据竞争。下面用 \`std::atomic<int>\` 安全计数，并用 \`join()\` 等待两个线程结束。把本地编译命令加上 \`-pthread\`，试着预测输出。

\`\`\`cpp
#include <atomic>
#include <iostream>
#include <thread>

void increment(std::atomic<int>& count) {
    count.fetch_add(1);
}

int main() {
    std::atomic<int> count{0};
    std::thread first([&count] { increment(count); });
    std::thread second([&count] { increment(count); });
    first.join();
    second.join();
    std::cout << count.load() << '\\n';
}
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <vector>

int countPassing(const std::vector<int>& scores) {
    int passing = 0;
    for (int score : scores) {
        if (score > 60) { // TODO: 找出边界错误。
            ++passing;
        }
    }
    return passing;
}

void reportCheck(const std::vector<int>& scores, int expected) {
    // TODO: 比较实际值和预期值，输出 PASS 或 FAIL。
}

int main() {
    int count = 0;
    std::cin >> count;
    std::vector<int> scores(count);
    for (int& score : scores) {
        std::cin >> score;
    }
    int expected = 0;
    std::cin >> expected;
    reportCheck(scores, expected);
}
`,
      answerCode: String.raw`#include <iostream>
#include <vector>

int countPassing(const std::vector<int>& scores) {
    int passing = 0;
    for (int score : scores) {
        if (score >= 60) {
            ++passing;
        }
    }
    return passing;
}

void reportCheck(const std::vector<int>& scores, int expected) {
    if (countPassing(scores) == expected) {
        std::cout << "PASS\n";
    } else {
        std::cout << "FAIL\n";
    }
}

int main() {
    int count = 0;
    std::cin >> count;
    std::vector<int> scores(count);
    for (int& score : scores) {
        std::cin >> score;
    }
    int expected = 0;
    std::cin >> expected;
    reportCheck(scores, expected);
}
`,
      testCases: [
        { id: "check-threshold", title: "覆盖 60 分边界", stdin: "3\n59 60 100\n2", expectedOutput: "PASS" },
        { id: "check-wrong", title: "错误预期会失败", stdin: "3\n59 60 100\n1", expectedOutput: "FAIL" },
        { id: "check-empty", title: "没有成绩", stdin: "0\n0", expectedOutput: "PASS" },
        { id: "check-below", title: "全部未及格", stdin: "2\n0 59\n0", expectedOutput: "PASS" }
      ]
    },
    {
      id: 13,
      revisedTask: true,
      title: "阶段实战 · 成绩统计",
      difficulty: "挑战",
      estimatedMinutes: 25,
      goals: ["组合输入检查和独立的计算函数", "正确处理空数据和小数", "把自己的代码接进可构建的项目"],
      hint: "先让空输入通过，再算总和与及格人数。注意整数相除会截断小数，除法前把总和转成 double；输出保留两位小数的代码已经写好。",
      sources: [
        { title: "cppreference: std::setprecision", url: "https://en.cppreference.com/w/cpp/io/manip/setprecision" },
        { title: "cppreference: static_cast", url: "https://en.cppreference.com/w/cpp/language/static_cast" }
      ],
      tutorial: `### 把前几章接到一起

第 11 章的 \`readScores\` 已放进起始代码，负责读入和检查。第 12 章的测试方法可以用来验证 \`countPassing\` 和 \`average\`。计算平均分前先判断 \`scores.empty()\`，避免除以 0；求和后再用 \`static_cast<double>(total) / scores.size()\` 做浮点除法，否则 C++ 的整数除法会把小数部分截断。

先核对小数和及格边界。允许空数据，得到 0 条和 0.00。遇到坏数据时只报告 \`invalid\`。通关后下载文件版，解压后编译和运行，再把自己的两个计算函数接入，跑测试后增加最高分。

### 实战挑战

实现 \`average\` 和 \`countPassing\`。输入是以空白分隔的整数成绩，不带条数。有效成绩范围是 0 到 100。输出依次是条数、保留两位小数的平均分和及格人数，字段用空格分隔。遇到非法输入只输出 \`invalid\`。

\`\`\`text
输入
59 60
83 84

输出
4 71.50 3
\`\`\``,
      starterCode: String.raw`#include <charconv>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

${scoreParser}

${readScores}

double average(const std::vector<int>& scores) {
    // TODO: 计算平均分，空集合返回 0.0。
    return 0.0;
}

int countPassing(const std::vector<int>& scores) {
    // TODO: 统计至少 60 分的成绩。
    return 0;
}

int main() {
    std::vector<int> scores;
    if (!readScores(std::cin, scores)) {
        std::cout << "invalid\n";
        return 0;
    }

    std::cout << scores.size() << ' ' << std::fixed << std::setprecision(2)
              << average(scores) << ' ' << countPassing(scores) << '\n';
}
`,
      answerCode: String.raw`#include <charconv>
#include <iomanip>
#include <iostream>
#include <string>
#include <vector>

${scoreParser}

${readScores}

double average(const std::vector<int>& scores) {
    if (scores.empty()) {
        return 0.0;
    }
    long long total = 0;
    for (int score : scores) {
        total += score;
    }
    return static_cast<double>(total) / scores.size();
}

int countPassing(const std::vector<int>& scores) {
    int passing = 0;
    for (int score : scores) {
        if (score >= 60) {
            ++passing;
        }
    }
    return passing;
}

int main() {
    std::vector<int> scores;
    if (!readScores(std::cin, scores)) {
        std::cout << "invalid\n";
        return 0;
    }

    std::cout << scores.size() << ' ' << std::fixed << std::setprecision(2)
              << average(scores) << ' ' << countPassing(scores) << '\n';
}
`,
      testCases: [
        { id: "report-mixed", title: "小数和及格边界", stdin: "59 60\n83 84", expectedOutput: "4 71.50 3" },
        { id: "report-empty", title: "空成绩单", stdin: "", expectedOutput: "0 0.00 0" },
        { id: "report-rounding", title: "保留两位小数", stdin: "1 1 0", expectedOutput: "3 0.67 0" },
        { id: "report-maximum", title: "单个满分", stdin: "100", expectedOutput: "1 100.00 1" },
        { id: "report-invalid-token", title: "非法格式", stdin: "88 90abc", expectedOutput: "invalid" },
        { id: "report-invalid-range", title: "超出成绩范围", stdin: "60 -1", expectedOutput: "invalid" }
      ]
    },
    {
      id: 14,
      title: "字符串进阶与整行读取",
      difficulty: "基础",
      estimatedMinutes: 14,
      goals: [
        "用 std::getline 读取包含空格的整行文本",
        "用 std::cin >> std::ws 处理格式化输入与整行读取混用时的换行残留",
        "配合 find、substr 与 std::string::npos 拆解结构化文本"
      ],
      hint: "先用 if (!(std::cin >> n)) return 0; 读条数，再用 std::getline(std::cin >> std::ws, line) 读取每一行；用 auto pos = line.find('='); 判断 pos == std::string::npos || pos == 0 输出 invalid。",
      sources: [
        { title: "cppreference: std::getline", url: "https://en.cppreference.com/w/cpp/string/basic_string/getline" },
        { title: "cppreference: std::ws", url: "https://en.cppreference.com/w/cpp/io/manip/ws" },
        { title: "cppreference: std::string::find", url: "https://en.cppreference.com/w/cpp/string/basic_string/find" }
      ],
      tutorial: `### 读懂整行与拆串

\`std::cin >> str\` 遇到空格就会停下；当一行里包含空格（例如 \`name=Ada Lovelace\`）时，需要用 \`std::getline\`。常见坑是前面刚用 \`std::cin >> n\` 读完数字，缓冲区里还留着 \`\\n\`，紧接着 \`std::getline\` 会读到一条空行：

\`\`\`cpp
int n = 0;
std::cin >> n;
std::string line;
std::getline(std::cin >> std::ws, line); // >> std::ws 自动丢弃前导空白与残余换行
\`\`\`

拆串常用 \`find\` 与 \`substr\`。找不到目标字符时，\`find\` 返回特殊常量 \`std::string::npos\`：

\`\`\`cpp
auto pos = line.find('=');
if (pos != std::string::npos && pos > 0) {
    std::string key = line.substr(0, pos);
    std::string val = line.substr(pos + 1);
}
\`\`\`

### 实战挑战

先读入行数 \`n\`（\`0–50\`），再逐行读取 \`n\` 条配置文本。每条应形如 \`key=value\`（\`value\` 可能含空格或多个 \`=\`）。若行内没有 \`=\` 或 \`key\` 为空（即 \`=\` 在第 0 位），输出 \`invalid\`；否则按**第一个 \`=\`** 拆成 \`key -> value\` 输出。

\`\`\`text
输入
2
name=Ada Lovelace
mode=a=b

输出
name -> Ada Lovelace
mode -> a=b
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <string>

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    for (int i = 0; i < n; ++i) {
        std::string line;
        std::getline(std::cin >> std::ws, line);
        // TODO: 查找 '=' 并按要求输出 key -> value 或 invalid
        std::cout << "todo\n";
    }
}
`,
      answerCode: String.raw`#include <iostream>
#include <string>

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    for (int i = 0; i < n; ++i) {
        std::string line;
        std::getline(std::cin >> std::ws, line);
        auto pos = line.find('=');
        if (pos == std::string::npos || pos == 0) {
            std::cout << "invalid\n";
        } else {
            std::cout << line.substr(0, pos) << " -> " << line.substr(pos + 1) << '\n';
        }
    }
}
`,
      testCases: [
        { id: "str-spaces", title: "值中包含空格", stdin: "2\nname=Ada Lovelace\ncity=New York", expectedOutput: "name -> Ada Lovelace\ncity -> New York" },
        { id: "str-multi-eq", title: "多个等号按首个拆分", stdin: "2\nmode=a=b=c\nlang=C++", expectedOutput: "mode -> a=b=c\nlang -> C++" },
        { id: "str-missing-eq", title: "缺少等号判定非法", stdin: "2\nbadline\nok=yes", expectedOutput: "invalid\nok -> yes" },
        { id: "str-empty-key", title: "空键名判定非法", stdin: "1\n=secret", expectedOutput: "invalid" },
        { id: "str-zero", title: "零条配置", stdin: "0", expectedOutput: "" }
      ]
    },
    {
      id: 15,
      title: "结构体、构造函数与枚举类",
      difficulty: "进阶",
      estimatedMinutes: 15,
      goals: [
        "用 enum class 定义强类型枚举避免命名冲突与隐式整数转换",
        "为 struct 编写带成员初始化列表的构造函数",
        "在成员方法中使用 switch 与尾置 const"
      ],
      hint: "在 Task 构造函数中用 : title(std::move(t)), priority(p) 初始化字段；weight() 用 switch (priority) 分别返回 1、2、3。",
      sources: [
        { title: "cppreference: 枚举 (enum class)", url: "https://en.cppreference.com/w/cpp/language/enum" },
        { title: "cppreference: 成员初始化列表", url: "https://en.cppreference.com/w/cpp/language/constructor" }
      ],
      tutorial: `### 让数据结构带着规则诞生

传统 \`enum\` 的成员会泄漏到外层作用域，推荐改用强作用域枚举 \`enum class\`。\`struct\` 默认成员为 \`public\`，很适合搭配**构造函数 + 成员初始化列表**表达纯数据模型：

\`\`\`cpp
enum class Priority { Low, Medium, High };

struct Task {
    std::string title;
    Priority priority;

    Task(std::string t, Priority p)
        : title(std::move(t)), priority(p) {}

    int weight() const {
        switch (priority) {
            case Priority::High: return 3;
            case Priority::Medium: return 2;
            case Priority::Low: return 1;
        }
        return 1;
    }
};
\`\`\`

### 实战挑战

完善 \`Task\` 结构体的构造函数与 \`weight()\` 方法（\`Low=1\`、\`Medium=2\`、\`High=3\`）。读入任务数 \`n\`（\`0–100\`）及 \`n\` 条 \`名称 级别\`（\`low\` / \`mid\` / \`high\`），统计并输出 \`总权重 高优先级数量\`（空格分隔）。

\`\`\`text
输入
3
docs low
fix high
test mid

输出
6 1
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <string>
#include <utility>

enum class Priority { Low, Medium, High };

struct Task {
    std::string title;
    Priority priority;

    // TODO: 编写构造函数初始化 title 和 priority，并实现 weight() const
    Task(std::string t, Priority p) : title(std::move(t)), priority(p) {}

    int weight() const {
        return 0;
    }
};

Priority parsePriority(const std::string& level) {
    if (level == "high") return Priority::High;
    if (level == "mid") return Priority::Medium;
    return Priority::Low;
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    int totalWeight = 0;
    int highCount = 0;
    for (int i = 0; i < n; ++i) {
        std::string name, level;
        std::cin >> name >> level;
        Task task(name, parsePriority(level));
        totalWeight += task.weight();
        if (task.priority == Priority::High) ++highCount;
    }
    std::cout << totalWeight << ' ' << highCount << '\n';
}
`,
      answerCode: String.raw`#include <iostream>
#include <string>
#include <utility>

enum class Priority { Low, Medium, High };

struct Task {
    std::string title;
    Priority priority;

    Task(std::string t, Priority p) : title(std::move(t)), priority(p) {}

    int weight() const {
        switch (priority) {
            case Priority::High: return 3;
            case Priority::Medium: return 2;
            case Priority::Low: return 1;
        }
        return 1;
    }
};

Priority parsePriority(const std::string& level) {
    if (level == "high") return Priority::High;
    if (level == "mid") return Priority::Medium;
    return Priority::Low;
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    int totalWeight = 0;
    int highCount = 0;
    for (int i = 0; i < n; ++i) {
        std::string name, level;
        std::cin >> name >> level;
        Task task(name, parsePriority(level));
        totalWeight += task.weight();
        if (task.priority == Priority::High) ++highCount;
    }
    std::cout << totalWeight << ' ' << highCount << '\n';
}
`,
      testCases: [
        { id: "struct-mixed", title: "混合优先级", stdin: "3\ndocs low\nfix high\ntest mid", expectedOutput: "6 1" },
        { id: "struct-high", title: "全部高优先级", stdin: "2\nauth high\ndb high", expectedOutput: "6 2" },
        { id: "struct-none-high", title: "无高优先级", stdin: "2\na low\nb mid", expectedOutput: "3 0" },
        { id: "struct-empty", title: "零条任务", stdin: "0", expectedOutput: "0 0" }
      ]
    },
    {
      id: 16,
      title: "继承、多态与虚函数",
      difficulty: "进阶",
      estimatedMinutes: 18,
      goals: [
        "用纯虚函数 = 0 与 virtual ~Base() = default 定义抽象基类",
        "用 override 显式重写派生类方法，让编译器检查签名一致",
        "通过 const Base& 基类引用统一调用不同派生对象"
      ],
      hint: "Rect::area() const override 返回 w * h；Triangle::area() const override 返回 0.5 * b * h；addArea 中写 total += shape.area();。",
      sources: [
        { title: "cppreference: virtual 说明符", url: "https://en.cppreference.com/w/cpp/language/virtual" },
        { title: "cppreference: override 说明符", url: "https://en.cppreference.com/w/cpp/language/override" }
      ],
      tutorial: `### 一套接口，多种形态

当不同类型（例如矩形 \`Rect\` 与三角形 \`Triangle\`）都要响应同一个操作（例如 \`area()\`）时，可以提取公共抽象基类 \`Shape\`，并在基类中把析构函数标记为 \`virtual\`：

\`\`\`cpp
struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0; // 纯虚函数：要求派生类必须实现
};

struct Circle : Shape {
    double r;
    explicit Circle(double radius) : r(radius) {}
    double area() const override { return 3.14 * r * r; }
};
\`\`\`

通过 \`const Shape&\` 接收对象时，程序在运行时会根据真实类型自动分派到对应派生类的 \`area()\`，这就是**运行时多态**。

### 实战挑战

补全 \`Rect\`（宽 \`w\`、高 \`h\`，面积 \`w * h\`）、\`Triangle\`（底 \`b\`、高 \`h\`，面积 \`0.5 * b * h\`）及工具函数 \`addArea(const Shape& shape, double& total)\`。读入命令条数 \`n\` 与 \`n\` 条 \`rect w h\` 或 \`tri b h\`，用 \`std::fixed << std::setprecision(2)\` 输出总面积。

\`\`\`text
输入
2
rect 3 4
tri 4 5

输出
22.00
\`\`\``,
      starterCode: String.raw`#include <iomanip>
#include <iostream>
#include <string>

struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

struct Rect : Shape {
    double w, h;
    Rect(double width, double height) : w(width), h(height) {}
    double area() const override {
        // TODO: 返回矩形面积
        return 0.0;
    }
};

struct Triangle : Shape {
    double b, h;
    Triangle(double base, double height) : b(base), h(height) {}
    double area() const override {
        // TODO: 返回三角形面积
        return 0.0;
    }
};

void addArea(const Shape& shape, double& total) {
    // TODO: 累加多态图形的面积
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    double total = 0.0;
    for (int i = 0; i < n; ++i) {
        std::string kind;
        double a = 0.0, b = 0.0;
        std::cin >> kind >> a >> b;
        if (kind == "rect") {
            addArea(Rect(a, b), total);
        } else if (kind == "tri") {
            addArea(Triangle(a, b), total);
        }
    }
    std::cout << std::fixed << std::setprecision(2) << total << '\n';
}
`,
      answerCode: String.raw`#include <iomanip>
#include <iostream>
#include <string>

struct Shape {
    virtual ~Shape() = default;
    virtual double area() const = 0;
};

struct Rect : Shape {
    double w, h;
    Rect(double width, double height) : w(width), h(height) {}
    double area() const override {
        return w * h;
    }
};

struct Triangle : Shape {
    double b, h;
    Triangle(double base, double height) : b(base), h(height) {}
    double area() const override {
        return 0.5 * b * h;
    }
};

void addArea(const Shape& shape, double& total) {
    total += shape.area();
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    double total = 0.0;
    for (int i = 0; i < n; ++i) {
        std::string kind;
        double a = 0.0, b = 0.0;
        std::cin >> kind >> a >> b;
        if (kind == "rect") {
            addArea(Rect(a, b), total);
        } else if (kind == "tri") {
            addArea(Triangle(a, b), total);
        }
    }
    std::cout << std::fixed << std::setprecision(2) << total << '\n';
}
`,
      testCases: [
        { id: "poly-mixed", title: "矩形与三角形", stdin: "2\nrect 3 4\ntri 4 5", expectedOutput: "22.00" },
        { id: "poly-tri-half", title: "小数三角形", stdin: "1\ntri 3 3", expectedOutput: "4.50" },
        { id: "poly-rects", title: "多个矩形", stdin: "2\nrect 2.5 4\nrect 1.5 2", expectedOutput: "13.00" },
        { id: "poly-empty", title: "零个图形", stdin: "0", expectedOutput: "0.00" }
      ]
    },
    {
      id: 17,
      title: "集合与哈希容器",
      difficulty: "进阶",
      estimatedMinutes: 15,
      goals: [
        "用 std::set 自动去重并按字典序维护元素",
        "用 std::unordered_map 实现平均 O(1) 哈希计数",
        "了解查表时用 find/count 避免 operator[] 意外插入新键"
      ],
      hint: "插入标签用 uniqueTags.insert(tag)；累加用户次数用 ++userCounts[user]；查询用户次数先用 auto it = userCounts.find(target); 判断，避免写入多余的 0 项。",
      sources: [
        { title: "cppreference: std::set", url: "https://en.cppreference.com/w/cpp/container/set" },
        { title: "cppreference: std::unordered_map", url: "https://en.cppreference.com/w/cpp/container/unordered_map" }
      ],
      tutorial: `### 按需挑选有序或哈希容器

- **\`std::set<T>\`**（\`<set>\`）：底层是平衡树，插入会自动**去重并排序**，遍历即是有序不重复集合。
- **\`std::unordered_map<K, V>\`**（\`<unordered_map>\`）：底层是哈希表，不需要键顺序时查找与计数均摊 **O(1)**，比 \`std::map\` 更快。

\`\`\`cpp
std::set<std::string> tags;
tags.insert("io");
tags.insert("io"); // 自动去重，size() 仍为 1

std::unordered_map<std::string, int> visits;
auto it = visits.find("ada");
int cnt = (it == visits.end()) ? 0 : it->second;
\`\`\`

### 实战挑战

先读记录数 \`n\`（\`0–100\`）与 \`n\` 条 \`用户名 标签\`（均不含空格），最后读入一个查询用户名 \`target\`。用哈希表统计每个用户提交次数，用集合收集去重后的全部标签。第一行输出 \`count: <target 出现次数>\`，第二行输出 \`unique: <去重标签数>\` 及按字典序排列的全部标签（空格分隔；若标签数为 0 则只输出 \`unique: 0\`）。

\`\`\`text
输入
4
ada cpp
bob stl
ada stl
ada raii
ada

输出
count: 3
unique: 3 cpp raii stl
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <set>
#include <string>
#include <unordered_map>

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::unordered_map<std::string, int> userCounts;
    std::set<std::string> uniqueTags;
    for (int i = 0; i < n; ++i) {
        std::string user, tag;
        std::cin >> user >> tag;
        // TODO: 统计 user 出现次数，并将 tag 存入 uniqueTags
    }
    std::string target;
    std::cin >> target;

    // TODO: 输出 count 与 unique 行
    std::cout << "count: 0\nunique: 0\n";
}
`,
      answerCode: String.raw`#include <iostream>
#include <set>
#include <string>
#include <unordered_map>

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::unordered_map<std::string, int> userCounts;
    std::set<std::string> uniqueTags;
    for (int i = 0; i < n; ++i) {
        std::string user, tag;
        std::cin >> user >> tag;
        ++userCounts[user];
        uniqueTags.insert(tag);
    }
    std::string target;
    std::cin >> target;

    auto it = userCounts.find(target);
    int hit = (it == userCounts.end()) ? 0 : it->second;
    std::cout << "count: " << hit << '\n';
    std::cout << "unique: " << uniqueTags.size();
    for (const std::string& tag : uniqueTags) {
        std::cout << ' ' << tag;
    }
    std::cout << '\n';
}
`,
      testCases: [
        { id: "set-hit", title: "命中并去重排序", stdin: "4\nada cpp\nbob stl\nada stl\nada raii\nada", expectedOutput: "count: 3\nunique: 3 cpp raii stl" },
        { id: "set-miss", title: "查询不存在的用户", stdin: "2\nalice map\nbob set\ncharlie", expectedOutput: "count: 0\nunique: 2 map set" },
        { id: "set-single", title: "全部相同标签", stdin: "3\na io\na io\na io\na", expectedOutput: "count: 3\nunique: 1 io" },
        { id: "set-empty", title: "零条记录", stdin: "0\nada", expectedOutput: "count: 0\nunique: 0" }
      ]
    },
    {
      id: 18,
      title: "指针基础与内存生命周期",
      difficulty: "进阶",
      estimatedMinutes: 16,
      goals: [
        "区分取地址 &x 与解引用 *ptr，用 nullptr 表示空指针",
        "用只读观察指针 const int* 查找而不接管所有权",
        "理解栈变量自动释放与堆内存需要所有权管理的差异"
      ],
      hint: "遍历 nums 时写 for (const int& x : nums) { if (x % 2 == 0) return &x; }，循环结束未找到返回 nullptr；注意不能用值拷贝变量的地址。",
      sources: [
        { title: "cppreference: 指针声明", url: "https://en.cppreference.com/w/cpp/language/pointer" },
        { title: "cppreference: nullptr", url: "https://en.cppreference.com/w/cpp/language/nullptr" }
      ],
      tutorial: `### 指针：存储地址的观察者

引用一旦绑定就不能改指，也不能为空；而**指针 \`T*\`** 保存另一个变量的内存地址，可以用 \`nullptr\` 表示“没有指向任何对象”。在现代 C++ 中，裸指针最安全、常见的用法是**只做非拥有观察**（不负责 \`new\`/\`delete\`）：

\`\`\`cpp
int a = 10;
const int* ptr = &a;     // &a 取得地址
if (ptr != nullptr) {
    std::cout << *ptr;   // *ptr 解引用读取目标值
}
\`\`\`

> 切记：绝不要返回局部变量或范围循环值拷贝 \`for (int x : nums)\` 的地址 \`&x\`——它只是临时副本，离开循环就销毁变成悬垂指针。要写 \`for (const int& x : nums)\` 绑定原元素。

### 实战挑战

实现 \`const int* findFirstEven(const std::vector<int>& nums)\`，返回指向容器中**第一个偶数**的指针；若不存在偶数则返回 \`nullptr\`。\`main\` 会读入 \`n\` 与 \`n\` 个整数，找到时输出 \`found: 值\`，否则输出 \`none\`。

\`\`\`text
输入  4 5 7 6 8
输出  found: 6
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <vector>

const int* findFirstEven(const std::vector<int>& nums) {
    // TODO: 返回第一个偶数的地址，没有则返回 nullptr
    return nullptr;
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::vector<int> nums(n);
    for (int i = 0; i < n; ++i) std::cin >> nums[i];

    if (const int* found = findFirstEven(nums)) {
        std::cout << "found: " << *found << '\n';
    } else {
        std::cout << "none\n";
    }
}
`,
      answerCode: String.raw`#include <iostream>
#include <vector>

const int* findFirstEven(const std::vector<int>& nums) {
    for (const int& x : nums) {
        if (x % 2 == 0) {
            return &x;
        }
    }
    return nullptr;
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::vector<int> nums(n);
    for (int i = 0; i < n; ++i) std::cin >> nums[i];

    if (const int* found = findFirstEven(nums)) {
        std::cout << "found: " << *found << '\n';
    } else {
        std::cout << "none\n";
    }
}
`,
      testCases: [
        { id: "ptr-basic-hit", title: "命中第一个偶数", stdin: "4\n5 7 6 8", expectedOutput: "found: 6" },
        { id: "ptr-basic-zero", title: "0 也是偶数", stdin: "3\n1 0 3", expectedOutput: "found: 0" },
        { id: "ptr-basic-neg", title: "负偶数", stdin: "3\n-3 -4 2", expectedOutput: "found: -4" },
        { id: "ptr-basic-miss", title: "全为奇数", stdin: "3\n1 3 5", expectedOutput: "none" },
        { id: "ptr-basic-empty", title: "空数组", stdin: "0", expectedOutput: "none" }
      ]
    },
    {
      id: 19,
      title: "智能指针与 RAII",
      difficulty: "进阶",
      estimatedMinutes: 16,
      goals: [
        "理解 RAII：用对象生命周期管理堆内存和资源释放",
        "使用 std::make_unique<T> 创建独占所有权智能指针",
        "学会用 std::move 转移所有权而非裸指针手动 delete"
      ],
      hint: "用 while (std::cin >> x) 逐个读取整数，每次用 std::make_unique<int>(x) 包装，累加 *current 并用 !best || *current > *best 判断，通过 best = std::move(current) 转移最大值所有权。",
      sources: [
        { title: "cppreference: std::unique_ptr", url: "https://en.cppreference.com/w/cpp/memory/unique_ptr" },
        { title: "cppreference: std::make_unique", url: "https://en.cppreference.com/w/cpp/memory/unique_ptr/make_unique" },
        { title: "cppreference: std::move", url: "https://en.cppreference.com/w/cpp/utility/move" }
      ],
      tutorial: `### 告别手写 delete

认识裸指针后，你会明白手动管理堆内存一旦遇到提前 \`return\` 或异常极易泄漏。现代 C++ 使用 **RAII（资源获取即初始化）**，推荐默认使用独占智能指针 \`std::unique_ptr\`（\`<memory>\` 头文件）：

\`\`\`cpp
#include <memory>
#include <utility>

auto p = std::make_unique<int>(42);
int value = *p;             // 解引用读取对象中的值
auto p2 = std::move(p);     // 转移所有权后，p 自动变为 nullptr
if (!p) { /* p 当前不拥有任何对象 */ }
\`\`\`

可以用 \`*best\` 取出当前保存的整数，也可以直接用 \`if (!best)\` 判断智能指针是否为空，作用域结束时自动安全释放内存。

### 实战挑战

读取若干个以空白分隔的整数（可能为空输入），在循环中依次为每个整数分配 \`std::unique_ptr<int>\` 并累加总和，通过 \`std::move\` 保留最大值对应的智能指针。若没有输入任何整数，输出 \`empty\`；否则输出 \`sum max\`（空格分隔）。

\`\`\`text
输入  3 -5 12 4
输出  14 12
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <memory>
#include <utility>

int main() {
    int x;
    // TODO: 用 std::make_unique<int>(x) 与 std::move 读取并统计总和与最大值
    if (std::cin >> x) {
        std::cout << 0 << ' ' << 0 << '\n';
    } else {
        std::cout << "empty\n";
    }
}
`,
      answerCode: String.raw`#include <iostream>
#include <memory>
#include <utility>

int main() {
    int x;
    std::unique_ptr<int> best;
    long long sum = 0;
    while (std::cin >> x) {
        auto current = std::make_unique<int>(x);
        sum += *current;
        if (!best || *current > *best) {
            best = std::move(current);
        }
    }
    if (!best) {
        std::cout << "empty\n";
        return 0;
    }
    std::cout << sum << ' ' << *best << '\n';
}
`,
      testCases: [
        { id: "ptr-mixed", title: "正负数混合", stdin: "3 -5 12 4", expectedOutput: "14 12" },
        { id: "ptr-single", title: "单个整数", stdin: "42", expectedOutput: "42 42" },
        { id: "ptr-all-neg", title: "全为负数", stdin: "-10 -3 -7", expectedOutput: "-20 -3" },
        { id: "ptr-empty", title: "空输入", stdin: "", expectedOutput: "empty" }
      ]
    },
    {
      id: 20,
      title: "模板与泛型函数",
      difficulty: "进阶",
      estimatedMinutes: 15,
      goals: [
        "用 template <typename T> 编写可复用的泛型函数",
        "理解函数模板按调用实参自动推导类型参数",
        "结合 const 引用参数避免不必要的值拷贝"
      ],
      hint: "写出 template <typename T> T clampValue(const T& val, const T& low, const T& high)，用 int 和 double 各调用一次。",
      sources: [
        { title: "cppreference: 函数模板", url: "https://en.cppreference.com/w/cpp/language/function_template" },
        { title: "cppreference: std::clamp", url: "https://en.cppreference.com/w/cpp/algorithm/clamp" }
      ],
      tutorial: `### 一份模板，多种类型

很多算法（取较大值、限制范围、交换）对 \`int\`、\`double\`、\`std::string\` 逻辑完全一致。使用 \`template <typename T>\` 可以只写一次，由编译器根据实参类型在编译期自动推导 \`T\` 并生成对应版本：

\`\`\`cpp
template <typename T>
const T& pickMax(const T& a, const T& b) {
    return (a < b) ? b : a;
}
\`\`\`

注意模板推导要求传入的几个 \`T\` 类型参数保持一致（例如三个都是 \`int\` 或三个都是 \`double\`）；另外 C++17 标准库 \`<algorithm>\` 中已内置了类似的 \`std::clamp\`。

### 实战挑战

编写泛型函数模板 \`clampValue(val, low, high)\`，将 \`val\` 限制在闭区间 \`[low, high]\` 内（小于 \`low\` 返回 \`low\`，大于 \`high\` 返回 \`high\`）。程序先读入整数 \`iv ilo ihi\`，再读入小数 \`dv dlo dhi\`，分别调用同一份模板并用 \`std::fixed << std::setprecision(2)\` 输出整数结果与小数结果（空格分隔）。

\`\`\`text
输入  -5 0 10 1.25 2.0 5.5
输出  0 2.00
\`\`\``,
      starterCode: String.raw`#include <iomanip>
#include <iostream>

// TODO: 实现 template <typename T> clampValue(val, low, high)

int main() {
    int iv, ilo, ihi;
    double dv, dlo, dhi;
    if (!(std::cin >> iv >> ilo >> ihi >> dv >> dlo >> dhi)) {
        return 0;
    }
    std::cout << 0 << ' ' << std::fixed << std::setprecision(2) << 0.0 << '\n';
}
`,
      answerCode: String.raw`#include <iomanip>
#include <iostream>

template <typename T>
T clampValue(const T& val, const T& low, const T& high) {
    if (val < low) return low;
    if (high < val) return high;
    return val;
}

int main() {
    int iv, ilo, ihi;
    double dv, dlo, dhi;
    if (!(std::cin >> iv >> ilo >> ihi >> dv >> dlo >> dhi)) {
        return 0;
    }
    int ir = clampValue(iv, ilo, ihi);
    double dr = clampValue(dv, dlo, dhi);
    std::cout << ir << ' ' << std::fixed << std::setprecision(2) << dr << '\n';
}
`,
      testCases: [
        { id: "tpl-low", title: "低于下界", stdin: "-5 0 10 1.25 2.0 5.5", expectedOutput: "0 2.00" },
        { id: "tpl-high", title: "高于上界", stdin: "25 0 10 9.8 2.0 5.5", expectedOutput: "10 5.50" },
        { id: "tpl-mid", title: "恰好在区间内", stdin: "7 0 10 3.5 2.0 5.5", expectedOutput: "7 3.50" },
        { id: "tpl-edge", title: "边界相等", stdin: "10 0 10 2.0 2.0 5.5", expectedOutput: "10 2.00" }
      ]
    },
    {
      id: 21,
      title: "std::optional 与错误处理",
      difficulty: "进阶",
      estimatedMinutes: 16,
      goals: [
        "用 C++17 std::optional<T> 明确表达“可能有值也可能没有”的返回结果",
        "区分 std::nullopt 可预期空结果与 throw / catch 异常处理",
        "用 if (res) 或 value_or 安全读取 optional 中的值"
      ],
      hint: "在 safeDivide 中先判断 if (b == 0.0) return std::nullopt; 否则返回 a / b；main 中检查 if (auto q = safeDivide(a, b)) 再输出 *q。",
      sources: [
        { title: "cppreference: std::optional", url: "https://en.cppreference.com/w/cpp/utility/optional" },
        { title: "cppreference: try-catch 块", url: "https://en.cppreference.com/w/cpp/language/try_catch" }
      ],
      tutorial: `### 让“无解”成为类型系统的一部分

以前函数失败时常常返回 \`-1\` 或传输出参数，容易被调用者忽略。C++17 引入的 \`std::optional<T>\`（\`<optional>\`）在函数签名里直接写明“可能返回 \`std::nullopt\`”：

\`\`\`cpp
#include <optional>

std::optional<int> parsePositive(int x) {
    if (x <= 0) return std::nullopt;
    return x;
}
// 调用方：if (auto v = parsePositive(n)) { use(*v); }
\`\`\`

而面对不可在局部消化、需要向上层传播的异常错误（如 \`std::stoi\` 格式崩溃或越界），则可以用 \`try { ... } catch (const std::exception& e) { ... }\` 捕获处理。

### 实战挑战

实现 \`std::optional<double> safeDivide(double a, double b)\`：当 \`b == 0.0\` 时返回 \`std::nullopt\`，否则返回 \`a / b\`。程序读入组数 \`n\` 与 \`n\` 对实数 \`a b\`，有值时用 \`std::fixed << std::setprecision(2)\` 输出商，否则输出 \`div0\`。

\`\`\`text
输入
2
7 2
5 0

输出
3.50
div0
\`\`\``,
      starterCode: String.raw`#include <iomanip>
#include <iostream>
#include <optional>

std::optional<double> safeDivide(double a, double b) {
    // TODO: 除数为 0 时返回 std::nullopt，否则返回 a / b
    return std::nullopt;
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::cout << std::fixed << std::setprecision(2);
    for (int i = 0; i < n; ++i) {
        double a = 0.0, b = 0.0;
        std::cin >> a >> b;
        if (auto q = safeDivide(a, b)) {
            std::cout << *q << '\n';
        } else {
            std::cout << "div0\n";
        }
    }
}
`,
      answerCode: String.raw`#include <iomanip>
#include <iostream>
#include <optional>

std::optional<double> safeDivide(double a, double b) {
    if (b == 0.0) {
        return std::nullopt;
    }
    return a / b;
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::cout << std::fixed << std::setprecision(2);
    for (int i = 0; i < n; ++i) {
        double a = 0.0, b = 0.0;
        std::cin >> a >> b;
        if (auto q = safeDivide(a, b)) {
            std::cout << *q << '\n';
        } else {
            std::cout << "div0\n";
        }
    }
}
`,
      testCases: [
        { id: "opt-mixed", title: "正常与除以零", stdin: "2\n7 2\n5 0", expectedOutput: "3.50\ndiv0" },
        { id: "opt-neg", title: "负数与小数", stdin: "2\n-9 4\n0 3", expectedOutput: "-2.25\n0.00" },
        { id: "opt-all-zero", title: "全部分母为零", stdin: "2\n1 0\n-4 0", expectedOutput: "div0\ndiv0" },
        { id: "opt-empty", title: "零组输入", stdin: "0", expectedOutput: "" }
      ]
    },
    {
      id: 22,
      title: "STL 算法与 Lambda",
      difficulty: "挑战",
      estimatedMinutes: 18,
      goals: [
        "配合 <algorithm> 和 <numeric> 用 std::sort 与 std::count_if 替代手写循环",
        "用 Lambda 表达式 [捕获](参数){ 函数体 } 定义就地排序与谓词",
        "用 std::accumulate 计算容器元素累加和"
      ],
      hint: "用 [k](int x) { return x >= k; } 配合 std::count_if 计数；std::accumulate 第三个参数传 0LL 防止累加溢出；std::sort 传入 [](int a, int b) { return a > b; } 实现降序。",
      sources: [
        { title: "cppreference: <algorithm>", url: "https://en.cppreference.com/w/cpp/algorithm" },
        { title: "cppreference: std::accumulate", url: "https://en.cppreference.com/w/cpp/algorithm/accumulate" },
        { title: "cppreference: Lambda 表达式", url: "https://en.cppreference.com/w/cpp/language/lambda" }
      ],
      tutorial: `### 用算法库表达意图

现代 C++ 提倡 **No Raw Loops（少写裸循环）**：把遍历细节交给 \`std::sort\`、\`std::count_if\`、\`std::accumulate\`，把变化规则写进轻量的 **Lambda** 表达式里：

\`\`\`cpp
int threshold = 60;
auto passed = std::count_if(scores.begin(), scores.end(),
    [threshold](int s) { return s >= threshold; });
long long total = std::accumulate(scores.begin(), scores.end(), 0LL);
std::sort(scores.begin(), scores.end(), [](int a, int b) { return a > b; });
\`\`\`

- \`[threshold]\` 按值捕获外部变量，让 Lambda 内可以读取门槛。
- \`std::accumulate\` 的第三个参数决定了累加器类型，传 \`0LL\` 可防止大整数求和溢出。
- \`std::sort\` 默认升序；传入 \`[](int a, int b) { return a > b; }\` 即可改为降序。

### 实战挑战

先读入门槛整数 \`k\` 与数组长度 \`n\`，再读入 \`n\` 个整数存入 \`std::vector<int>\`。使用 STL 算法与 Lambda：1) 统计 \`>= k\` 的元素个数；2) 计算全部元素的总和；3) 将全部元素**降序排列**。依次输出 \`达标个数 总和\`（第一行）和降序后的序列（第二行，空格分隔；若 \`n == 0\` 则仅输出 \`0 0\`）。

\`\`\`text
输入
60 5
55 92 60 74 40

输出
3 321
92 74 60 55 40
\`\`\``,
      starterCode: String.raw`#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    int k, n;
    if (!(std::cin >> k >> n)) return 0;
    std::vector<int> nums(n);
    for (int i = 0; i < n; ++i) std::cin >> nums[i];

    // TODO: 使用 std::count_if、std::accumulate、std::sort 与 Lambda 完成统计与降序输出
    std::cout << 0 << ' ' << 0 << '\n';
}
`,
      answerCode: String.raw`#include <algorithm>
#include <iostream>
#include <numeric>
#include <vector>

int main() {
    int k, n;
    if (!(std::cin >> k >> n)) return 0;
    std::vector<int> nums(n);
    for (int i = 0; i < n; ++i) std::cin >> nums[i];

    auto passed = std::count_if(nums.begin(), nums.end(), [k](int x) { return x >= k; });
    long long sum = std::accumulate(nums.begin(), nums.end(), 0LL);
    std::sort(nums.begin(), nums.end(), [](int a, int b) { return a > b; });

    std::cout << passed << ' ' << sum << '\n';
    for (int i = 0; i < n; ++i) {
        if (i > 0) std::cout << ' ';
        std::cout << nums[i];
    }
    if (n > 0) std::cout << '\n';
}
`,
      testCases: [
        { id: "stl-normal", title: "常规排序与统计", stdin: "60 5\n55 92 60 74 40", expectedOutput: "3 321\n92 74 60 55 40" },
        { id: "stl-all-pass", title: "全部达标且含负数", stdin: "-10 3\n-5 -10 8", expectedOutput: "3 -7\n8 -5 -10" },
        { id: "stl-single", title: "单元素未达标", stdin: "100 1\n99", expectedOutput: "0 99\n99" },
        { id: "stl-empty", title: "空数组", stdin: "60 0", expectedOutput: "0 0" }
      ]
    },
    {
      id: 23,
      title: "移动语义与零法则",
      difficulty: "进阶",
      estimatedMinutes: 16,
      goals: [
        "区分左值引用与右值引用 T&&，理解 std::move 的零拷贝所有权转移",
        "践行“零法则（Rule of Zero）”：只组合标准库成员，不手写析构与拷贝控制函数",
        "避免大容器或长字符串按值传参时的隐式深拷贝"
      ],
      hint: "在 takeNote 中调用 inbox.push_back(std::move(note));，main 中调用 takeNote(inbox, std::move(note)); 避免复制 vector。",
      sources: [
        { title: "cppreference: 右值引用与移动构造函数", url: "https://en.cppreference.com/w/cpp/language/move_constructor" },
        { title: "cppreference: 零法则 (Rule of Zero)", url: "https://en.cppreference.com/w/cpp/language/rule_of_three" }
      ],
      tutorial: `### 零法则与就地转移

当一个 \`struct\` 的成员全部使用标准库容器（如 \`std::string\`、\`std::vector\`）时，编译器会自动生成正确的析构、拷贝与移动函数，你不需要自己写 \`~Note()\`——这就是现代 C++ 推崇的**零法则（Rule of Zero）**。

函数参数写为右值引用 \`Note&&\` 时，接收方用 \`std::move(note)\` 可以直接把内部堆缓冲区指针转交过去，而不用复制整个 \`vector\`：

\`\`\`cpp
void takeNote(std::vector<Note>& inbox, Note&& note) {
    inbox.push_back(std::move(note));
}
\`\`\`

### 实战挑战

补全 \`takeNote(inbox, std::move(note))\` 与主流程。读入笔记数 \`n\`（\`0–50\`），每条笔记先读标题 \`title\`（无空格）与数字个数 \`k\`，再读 \`k\` 个整数标签存入 \`Note::tags\`，移动到 \`inbox\`。最后遍历 \`inbox\`，每条按 \`title: 标签总和\` 输出（可用 \`std::accumulate\`）。

\`\`\`text
输入
2
math 3 10 20 30
cpp 0

输出
math: 60
cpp: 0
\`\`\``,
      starterCode: String.raw`#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>

struct Note {
    std::string title;
    std::vector<int> tags;
};

void takeNote(std::vector<Note>& inbox, Note&& note) {
    // TODO: 用 std::move 把 note 移入 inbox
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::vector<Note> inbox;
    for (int i = 0; i < n; ++i) {
        Note note;
        int k = 0;
        std::cin >> note.title >> k;
        note.tags.resize(k);
        for (int j = 0; j < k; ++j) std::cin >> note.tags[j];
        takeNote(inbox, std::move(note));
    }
    for (const Note& note : inbox) {
        long long sum = std::accumulate(note.tags.begin(), note.tags.end(), 0LL);
        std::cout << note.title << ": " << sum << '\n';
    }
}
`,
      answerCode: String.raw`#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>

struct Note {
    std::string title;
    std::vector<int> tags;
};

void takeNote(std::vector<Note>& inbox, Note&& note) {
    inbox.push_back(std::move(note));
}

int main() {
    int n = 0;
    if (!(std::cin >> n)) return 0;
    std::vector<Note> inbox;
    for (int i = 0; i < n; ++i) {
        Note note;
        int k = 0;
        std::cin >> note.title >> k;
        note.tags.resize(k);
        for (int j = 0; j < k; ++j) std::cin >> note.tags[j];
        takeNote(inbox, std::move(note));
    }
    for (const Note& note : inbox) {
        long long sum = std::accumulate(note.tags.begin(), note.tags.end(), 0LL);
        std::cout << note.title << ": " << sum << '\n';
    }
}
`,
      testCases: [
        { id: "move-basic", title: "多条笔记移动", stdin: "2\nmath 3 10 20 30\ncpp 0", expectedOutput: "math: 60\ncpp: 0" },
        { id: "move-neg", title: "含负整数标签", stdin: "2\na 3 -5 10 -2\nb 1 -9", expectedOutput: "a: 3\nb: -9" },
        { id: "move-single", title: "单条多标签", stdin: "1\nlog 4 1 2 3 4", expectedOutput: "log: 10" },
        { id: "move-empty", title: "零条笔记", stdin: "0", expectedOutput: "" }
      ]
    },
    {
      id: 24,
      title: "结课实战 · 迷你任务看板",
      difficulty: "挑战",
      estimatedMinutes: 28,
      goals: [
        "综合运用 struct、类封装、std::optional 与 STL 算法构建完整命令行模块",
        "用 std::find_if 与 std::count_if 代替手写查找与计数循环",
        "用自定义 Lambda 排序规则按多条件输出待办摘要"
      ],
      hint: "findTask 返回 const Task* 指针；add 在遍历去重后用 emplace_back/push_back 插入；complete 将匹配的 done 设为 true；summary 用 count_if 统计已完成数，收集所有未完成任务后按 priority 降序、id 升序排序。",
      sources: [
        { title: "cppreference: std::find_if", url: "https://en.cppreference.com/w/cpp/algorithm/find" },
        { title: "cppreference: std::sort", url: "https://en.cppreference.com/w/cpp/algorithm/sort" },
        { title: "ISO C++ Core Guidelines", url: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines" }
      ],
      tutorial: `### 收官综合项目

这一章把前面学到的 **\`struct\`、封装类 \`TaskBoard\`、\`std::vector\`、\`std::find_if\`、\`std::count_if\`、\`std::sort\` 与 Lambda** 组合成一个完整的迷你任务看板引擎：

- \`findById\` 先用 \`std::find_if\` 按 \`id\` 定位任务指针（找到返回指针，未找到返回 \`nullptr\`），既避免多处手写循环，也体现指针作“只读/可空观察者”的工程写法。
- \`summary\` 先统计总任务数、\`done\` 与 \`todo\` 计数，再过滤出所有待办项并按**优先级降序（高优先在前）、同优先级按 \`id\` 升序**排序。

### 实战挑战

完善 \`TaskBoard\` 的四个成员方法：\`add\`（忽略已存在的 \`id\`）、\`complete\`（将对应 \`id\` 标为已完成，找不到则忽略）、\`find\`（返回 \`std::optional<Task>\`）和 \`summary\`（按格式输出统计和排序后的待办列表）。命令直到输入结束：

- \`ADD id priority title\`：添加任务（\`priority\` 为 \`1–3\`，\`title\` 无空格）
- \`DONE id\`：完成任务
- \`FIND id\`：输出 \`FOUND id P<p> <DONE|TODO> title\` 或 \`NOT_FOUND id\`
- \`SUMMARY\`：首行输出 \`total: N done: D todo: T\`，随后每行一条待办 \`id P<p> title\`（按 \`priority\` 降序，相同按 \`id\` 升序）

\`\`\`text
输入
ADD 102 2 api
ADD 101 3 auth
ADD 103 1 docs
DONE 103
FIND 101
SUMMARY

输出
FOUND 101 P3 TODO auth
total: 3 done: 1 todo: 2
101 P3 auth
102 P2 api
\`\`\``,
      starterCode: String.raw`#include <algorithm>
#include <iostream>
#include <optional>
#include <string>
#include <utility>
#include <vector>

struct Task {
    int id;
    int priority;
    std::string title;
    bool done = false;
};

class TaskBoard {
private:
    std::vector<Task> tasks;

public:
    void add(int id, int priority, std::string title) {
        // TODO: 若 id 不存在则添加任务
    }

    void complete(int id) {
        // TODO: 将指定 id 任务标记为 done = true
    }

    std::optional<Task> find(int id) const {
        // TODO: 用 std::find_if 查找并返回副本，找不到返回 std::nullopt
        return std::nullopt;
    }

    void summary() const {
        // TODO: 统计 total / done / todo，并输出排序后的待办任务
        std::cout << "total: 0 done: 0 todo: 0\n";
    }
};

int main() {
    TaskBoard board;
    std::string cmd;
    while (std::cin >> cmd) {
        if (cmd == "ADD") {
            int id = 0, priority = 0;
            std::string title;
            std::cin >> id >> priority >> title;
            board.add(id, priority, std::move(title));
        } else if (cmd == "DONE") {
            int id = 0;
            std::cin >> id;
            board.complete(id);
        } else if (cmd == "FIND") {
            int id = 0;
            std::cin >> id;
            if (auto found = board.find(id)) {
                std::cout << "FOUND " << found->id << " P" << found->priority
                          << ' ' << (found->done ? "DONE" : "TODO") << ' ' << found->title << '\n';
            } else {
                std::cout << "NOT_FOUND " << id << '\n';
            }
        } else if (cmd == "SUMMARY") {
            board.summary();
        }
    }
}
`,
      answerCode: String.raw`#include <algorithm>
#include <iostream>
#include <optional>
#include <string>
#include <utility>
#include <vector>

struct Task {
    int id;
    int priority;
    std::string title;
    bool done = false;
};

class TaskBoard {
private:
    std::vector<Task> tasks;

public:
    void add(int id, int priority, std::string title) {
        auto it = std::find_if(tasks.begin(), tasks.end(),
            [id](const Task& t) { return t.id == id; });
        if (it != tasks.end()) return;
        tasks.push_back(Task{id, priority, std::move(title), false});
    }

    void complete(int id) {
        auto it = std::find_if(tasks.begin(), tasks.end(),
            [id](const Task& t) { return t.id == id; });
        if (it != tasks.end()) {
            it->done = true;
        }
    }

    std::optional<Task> find(int id) const {
        auto it = std::find_if(tasks.begin(), tasks.end(),
            [id](const Task& t) { return t.id == id; });
        if (it == tasks.end()) return std::nullopt;
        return *it;
    }

    void summary() const {
        auto doneCount = std::count_if(tasks.begin(), tasks.end(),
            [](const Task& t) { return t.done; });
        auto todoCount = static_cast<long long>(tasks.size()) - doneCount;
        std::cout << "total: " << tasks.size() << " done: " << doneCount
                  << " todo: " << todoCount << '\n';

        std::vector<const Task*> pending;
        for (const Task& t : tasks) {
            if (!t.done) pending.push_back(&t);
        }
        std::sort(pending.begin(), pending.end(), [](const Task* a, const Task* b) {
            if (a->priority != b->priority) return a->priority > b->priority;
            return a->id < b->id;
        });
        for (const Task* t : pending) {
            std::cout << t->id << " P" << t->priority << ' ' << t->title << '\n';
        }
    }
};

int main() {
    TaskBoard board;
    std::string cmd;
    while (std::cin >> cmd) {
        if (cmd == "ADD") {
            int id = 0, priority = 0;
            std::string title;
            std::cin >> id >> priority >> title;
            board.add(id, priority, std::move(title));
        } else if (cmd == "DONE") {
            int id = 0;
            std::cin >> id;
            board.complete(id);
        } else if (cmd == "FIND") {
            int id = 0;
            std::cin >> id;
            if (auto found = board.find(id)) {
                std::cout << "FOUND " << found->id << " P" << found->priority
                          << ' ' << (found->done ? "DONE" : "TODO") << ' ' << found->title << '\n';
            } else {
                std::cout << "NOT_FOUND " << id << '\n';
            }
        } else if (cmd == "SUMMARY") {
            board.summary();
        }
    }
}
`,
      testCases: [
        { id: "board-workflow", title: "增删查改与排序摘要", stdin: "ADD 102 2 api\nADD 101 3 auth\nADD 103 1 docs\nDONE 103\nFIND 101\nSUMMARY", expectedOutput: "FOUND 101 P3 TODO auth\ntotal: 3 done: 1 todo: 2\n101 P3 auth\n102 P2 api" },
        { id: "board-dup-tie", title: "重复 ID 忽略与同级按 ID 升序", stdin: "ADD 20 2 beta\nADD 10 2 alpha\nADD 20 3 ignored\nSUMMARY", expectedOutput: "total: 2 done: 0 todo: 2\n10 P2 alpha\n20 P2 beta" },
        { id: "board-all-done", title: "全部已完成", stdin: "ADD 1 3 deploy\nDONE 1\nFIND 1\nSUMMARY", expectedOutput: "FOUND 1 P3 DONE deploy\ntotal: 1 done: 1 todo: 0" },
        { id: "board-empty", title: "空看板查询与汇总", stdin: "FIND 9\nSUMMARY", expectedOutput: "NOT_FOUND 9\ntotal: 0 done: 0 todo: 0" },
        { id: "board-miss-done", title: "完成不存在的编号", stdin: "ADD 5 1 lint\nDONE 99\nFIND 99\nSUMMARY", expectedOutput: "NOT_FOUND 99\ntotal: 1 done: 0 todo: 1\n5 P1 lint" }
      ]
    }
  ];

  const CPP_ENRICHMENTS = {
    1: {
      hint: "把文字放进双引号。`std::cout` 后的 `<<` 可以连续接上文字和换行符 `'\\n'`。",
      addendum: [
        "| 代码成分 | 作用说明 | 常见写法 |",
        "| --- | --- | --- |",
        "| `#include <iostream>` | 引入标准输入输出流 | 放在文件最顶部，不加分号 |",
        "| `int main()` | 程序唯一入口函数 | 语句按顺序执行，花括号成对闭合 |",
        "| `std::cout << ...` | 向标准输出打印内容 | 换行优先用 `'\\n'`，避免频繁刷新缓冲区 |",
        "",
        "> [!WARN] 新手避坑",
        "> - **严格区分大小写与标点：**双引号 `\"\"`、尖括号 `<>` 和末尾分号 `;` 必须用英文半角符号。",
        "> - **单引号 vs 双引号：**单个字符（如 `'\\n'`）用单引号，字符串（如 `\"Hello\"`）用双引号。"
      ].join("\n"),
      think: {
        question: "在循环中输出几万行日志时，为什么推荐用 `'\\n'` 而不是 `std::endl`？",
        answer: "`std::endl` 除了换行还会强制刷新输出缓冲区（flush），高频输出时会明显拖慢性能；日常换行用 `'\\n'` 更快，仅在急需立即落盘或调试崩溃前才手动刷新。"
      }
    },
    2: {
      hint: "输入的顺序与变量一致：`std::cin >> item >> quantity >> price;`。乘法用 `*`，再用 `<<` 拼接输出。",
      addendum: [
        "| 常用类型 | 适用场景 | 头文件 / 默认习惯 |",
        "| --- | --- | --- |",
        "| `int` / `long long` | 计数、人数 / 大整数金额（分） | 内置类型，声明时随手初始化为 `0` |",
        "| `double` | 浮点小数（价格、均分、面积） | 与 `int` 混合运算自动提升为 `double` |",
        "| `std::string` | 变长文本 | 需包含 `#include <string>` |",
        "| `bool` | 真假标志（`true` / `false`） | 默认打印为 `1` / `0`，`std::boolalpha` 可印英文 |",
        "",
        "> [!WARN] 未初始化陷阱",
        "> C++ 局部内置类型变量（如 `int x;`）不会自动清零，里面是残留垃圾值。养成声明即初始化（如 `int x = 0;`）的习惯。"
      ].join("\n"),
      think: {
        question: "如果用户输入 `tea 3 2.5`，把 `double price` 误声明成 `int price` 会发生什么？",
        answer: "`std::cin >> price` 读到 `2` 后遇到小数点 `.` 就会停下，`price` 变成 `2`，剩下的 `.5` 会滞留在输入缓冲区里，污染后续读取。"
      }
    },
    3: {
      hint: "先用 `if (!(std::cin >> score) || score < 0 || score > 100)` 拦截非法输入，再用 `>= 60` 判断临界值。",
      addendum: [
        "| 测试输入 | 条件检查结果 | 预期输出 |",
        "| --- | --- | --- |",
        "| `abc` / 空输入 | `!(std::cin >> score)` 为真（短路） | `invalid` |",
        "| `-1` 或 `101` | 超出 `[0, 100]` 闭区间 | `invalid` |",
        "| `59` / `60` | 边界点对照：`59 < 60`，`60 >= 60` | `fail` / `pass` |",
        "",
        "> [!TIP] 卫语句（Guard Clause）风格",
        "> 先把读取失败与越界情况集中拦截并提前 `return 0;`，主逻辑就不需要多层缩进嵌套，可读性明显更高。"
      ].join("\n"),
      think: {
        question: "把 `score < 0 || !(std::cin >> score)` 写反顺序会有什么问题？",
        answer: "逻辑或 `||` 从左到右短路求值；如果先比较 `score < 0`，此时还没执行 `std::cin >> score`，比较的是初始值 `0` 而非用户输入。"
      }
    },
    4: {
      hint: "给总和设初值 `int total = 0;`；手算 `n = 2` 确认 `i <= n` 包含末项，且 `n = 0` 时自然跳过循环。",
      addendum: [
        "| 循环风格 | 适用场景 | 示例 |",
        "| --- | --- | --- |",
        "| `for (int i = 1; i <= n; ++i)` | 次数或区间明确 | 求 `1..n` 和、按步长累加 |",
        "| `while (cond)` | 仅知停止条件 | 持续读入直到流结束 `while (std::cin >> x)` |",
        "| 范围 `for` | 遍历整个容器 | `for (int x : nums)`（下章详解） |",
        "",
        "> [!WARN] 差一错误与职责拆分",
        "> - `i < n` 只算到 `n - 1`，包含 `n` 本身需写 `i <= n`。",
        "> - 让计算函数 `sumTo` 只负责 `return` 结果，把 `std::cin` / `std::cout` 留在 `main`，函数才容易复用与测试。"
      ].join("\n"),
      think: {
        question: "为什么 C++ 代码习惯写前置自增 `++i` 而不是后置 `i++`？",
        answer: "对 `int` 两者优化后一样快，但对容器迭代器等复杂对象，`i++` 语义上需要构造一份旧值副本，而 `++i` 直接就地递增无额外开销；养成写 `++i` 的统一习惯更符合 C++ 惯例。"
      }
    },
    5: {
      hint: "先用循环读入并 `push_back` 到 `std::vector<int>`，再用范围 `for` 统计严格大于 `0` 的元素个数。",
      addendum: [
        "| `vector` 常用操作 | 含义 | 注意事项 |",
        "| --- | --- | --- |",
        "| `v.push_back(x)` | 尾部追加元素（均摊 O(1)） | 容量不够时自动扩容搬迁 |",
        "| `v.size()` / `v.empty()` | 元素个数 / 是否为空 | `size()` 返回无符号 `size_t`，判空优先用 `empty()` |",
        "| `v[i]` vs `v.at(i)` | 下标访问 | `v[i]` 不检查越界；`v.at(i)` 越界抛 `out_of_range` |",
        "",
        "> [!WARN] 无符号减法陷阱",
        "> `v.size()` 是无符号整数 `size_t`。当 `v` 为空时，`v.size() - 1` 不会得到 `-1`，而是下溢成一个极大正数，切忌对空容器做 `i < v.size() - 1`！"
      ].join("\n"),
      think: {
        question: "如果事先已经知道要读入 `n` 个整数，提前调用 `nums.reserve(n)` 和不调用有什么区别？",
        answer: "两者结果完全相同，但 `reserve(n)` 会一次性预留足够连续内存，避免循环 `push_back` 期间多次扩容与搬迁拷贝，在大数据量下更快（注意 `reserve` 不改变 `size()`）。"
      }
    },
    6: {
      hint: "用 `long long total = 0;` 按「分」累计金额；每条先判 `quantity <= 0 || cents < 0` 并 `continue` 跳过。",
      addendum: [
        "| 校验边界 | 输入示例 | 期望行为 |",
        "| --- | --- | --- |",
        "| 正常记录 | `tea 2 350` | 输出 `tea: 700` 并计入 `total` |",
        "| 赠品（0 元） | `gift 1 0` | 合法！单价 `>= 0` 应输出 `gift: 0` |",
        "| 无效件数 / 负价 | `pen 0 120` / `x 2 -5` | `continue` 静默跳过，不输出也不累加 |",
        "| 无合法记录 | `n = 0` 或全部被跳过 | 仅输出 `total: 0` |",
        "",
        "> [!TIP] 为什么用整数「分」算钱",
        "> 二进制浮点 `double` 无法精确表示 `0.1`、`0.2` 等十进制小数，财务与计费系统通常用 `long long` 存储最小货币单位（分），从源头消灭舍入误差。"
      ].join("\n"),
      think: {
        question: "计算单条小计时，如果写 `int sub = quantity * cents;` 而后才加进 `long long total`，会有什么潜在风险？",
        answer: "右侧两个 `int` 相乘仍先按 32 位 `int` 运算，大额订单可能先发生整数溢出再转成 `long long`；写成 `1LL * quantity * cents` 或直接用 `long long` 变量更安全。"
      }
    },
    7: {
      hint: "修改元素时参数写 `std::vector<int>&` 且范围 `for` 用 `int& x`；只读求和函数参数写 `const std::vector<int>&`。",
      addendum: [
        "| 参数传递方式 | 是否复制实参 | 函数内能否修改外部原值 | 适用场景 |",
        "| --- | --- | --- | --- |",
        "| `int x`（按值） | 复制 | 不能 | `int`、`double`、`bool` 等小型内置类型 |",
        "| `const T& x`（常量引用） | 零拷贝 | 不能（编译器保护） | 只读 `std::string`、`std::vector` 等大对象 |",
        "| `T& x`（普通引用） | 零拷贝 | 能（直接改原对象） | 需要原地修改容器或通过参数回传结果 |",
        "",
        "> [!WARN] 范围 for 漏写 `&`",
        "> 在 `capScores` 里如果写成 `for (int s : scores)`，修改的只是临时副本，原 `scores` 纹丝不动；必须写成 `for (int& s : scores)`。"
      ].join("\n"),
      think: {
        question: "为什么只读 `int` 参数通常直接按值写 `int limit`，而不是写成 `const int& limit`？",
        answer: "`int` 本身只有 4 字节，放进寄存器直接传值比经由 8 字节引用指针间接解引用更快；`const&` 的收益主要体现在 `std::string`、`std::vector` 或大结构体上。"
      }
    },
    8: {
      hint: "`add` 先检查 `score < 0 || score > 100` 直接返回；合法时再同步更新有效条数和总分，查询方法末尾加 `const`。",
      addendum: [
        "| 类成员设计 | 修饰写法 | 作用 |",
        "| --- | --- | --- |",
        "| 内部状态字段 | `private:` + 默认初始化 `= 0` | 防止外部绕过校验直接篡改总分或条数 |",
        "| 状态变更接口 | `void add(int score)` | 集中校验并原子更新关联字段，守住不变量 |",
        "| 只读查询接口 | `int count() const` | 向编译器承诺不修改对象状态，可被 `const` 对象调用 |",
        "",
        "> [!TIP] 不变量（Invariant）思维",
        "> 封装的本质不是“藏起来”，而是确保对象的多个字段永远一致——`ScoreBook` 永远不会出现“条数加了 1 但总分没加”的半损坏状态。"
      ].join("\n"),
      think: {
        question: "如果一个只读方法 `int total() const` 漏写了末尾的 `const`，当有人拿着 `const ScoreBook& book` 调用 `book.total()` 时会发生什么？",
        answer: "会直接编译失败。编译器只允许在 `const` 引用或 `const` 对象上调用声明为 `const` 的成员函数，因此所有不修改成员状态的查询方法都应标上 `const`。"
      }
    },
    9: {
      hint: "遍历单词执行 `++counts[word];`（首次遇到会自动创建并从 `0` 递增），再用 `for (const auto& [word, n] : counts)` 输出。",
      addendum: [
        "| `std::map` 操作 | 行为说明 | 是否会意外插入新键 |",
        "| --- | --- | --- |",
        "| `++counts[w]` | 键不存在时先默认构造 `0` 再自增 | 会（计数累加时刚好省心） |",
        "| `counts.find(w)` | 返回迭代器，未找到等于 `counts.end()` | 不会（只读查询首选） |",
        "| `counts.count(w)` | 返回 `0` 或 `1` 判断是否存在 | 不会 |",
        "",
        "> [!WARN] 仅查询时慎用 `map[key]`",
        "> `std::map` 按键自动升序排列（底层红黑树，查找 O(log n)）。但只做只读查询时千万别直接写 `if (counts[w] > 0)`，否则会把不存在的词也悄悄插进表里变成 `0`！"
      ].join("\n"),
      think: {
        question: "在 `for (const auto& [item, cents] : price)` 中，如果把 `const auto&` 写成 `auto`，结果会变吗？性能有什么差异？",
        answer: "输出结果不变，但每一轮都会把键 `std::string` 和值拷贝一份临时副本；用 `const auto&` 可以零拷贝直接绑定到红黑树节点里的键值对。"
      }
    },
    10: {
      hint: "先用 `auto it = stock.find(item);` 查当前库存（无则为 `0`），算出 `next = cur + delta`；若 `next < 0` 则 `++rejected`，合法才写回。",
      addendum: [
        "| 流水案例 | 当前库存 | 变动后判断 | 结果 |",
        "| --- | --- | --- | --- |",
        "| `pen -1`（首次出现） | `0` | `-1 < 0`（非法） | 拒绝并 `++rejected`，不写入脏数据 |",
        "| `tea +5` 后 `tea -5` | `5` | `0 >= 0`（合法） | 库存归 `0`，最终输出时仅打印 `> 0` 项 |",
        "| `tea 0` | 不变 | `>= 0`（合法） | 接受但不改变余量，也不算拒绝 |",
        "",
        "> [!TIP] 事务先校验、后提交",
        "> 先算 `next = cur + delta` 再校验，合法才更新 `stock[item] = next`，这样被拒绝的流水既不会留下负库存，也不会往 `map` 塞进多余的 0 项。"
      ].join("\n"),
      think: {
        question: "如果某商品先入库 `5` 又恰好出库 `-5` 回到 `0`，遍历输出时怎么保证不把这件 0 库存商品印出来？",
        answer: "要么在输出循环里判断 `if (qty > 0)` 再打印，要么在库存归零时直接调用 `stock.erase(item)` 将该键移除；两者都能保证只输出正库存商品。"
      }
    },
    11: {
      hint: "用 `while (input >> token)` 逐项读取字符串，交给 `parseScore(token, score)` 校验；只要一次失败立刻 `return false;`。",
      addendum: [
        "| 流对象 | 父类接口 | 数据来源 |",
        "| --- | --- | --- |",
        "| `std::cin` | `std::istream` | 键盘或重定向的标准输入 |",
        "| `std::ifstream` | `std::istream` | 本地磁盘文件（析构自动关闭） |",
        "| `std::istringstream` | `std::istream` | 内存字符串（写单元测试最常用） |",
        "",
        "> [!TIP] 为什么先读 `std::string` 再用 `std::from_chars`",
        "> 直接 `input >> score` 遇到 `72abc` 会把 `72` 读走并把 `abc` 留给下一轮；先整段读成 `token` 再确认 `next == end`，就能精准拒掉夹杂字母的脏数据。"
      ].join("\n"),
      think: {
        question: "为什么 `readScores` 接收 `std::istream&` 而不是直接把 `std::cin` 写死在函数里面？",
        answer: "面向基类流引用编程后，同一份解析代码既能跑控制台、也能直接读本地文件 `std::ifstream`，还能在单元测试里传入 `std::istringstream` 构造任意脏数据。"
      }
    },
    12: {
      hint: "把 `countPassing` 里的 `> 60` 改成 `>= 60`；在 `reportCheck` 中比较 `countPassing(scores) == expected`，输出 `\"PASS\"` 或 `\"FAIL\"`。",
      addendum: [
        "| 边界用例 | 输入成绩 | 为什么必须测 |",
        "| --- | --- | --- |",
        "| 刚好及格 | `{ 59, 60 }` | 专抓 `>` vs `>=` 差一错误 |",
        "| 极端边界 | `{ 0, 100 }` | 确认最低分和满分都被正常统计 |",
        "| 空集合 | `{}` | 确认空输入返回 `0` 且不崩溃 |",
        "",
        "> [!TIP] 好测试的三原则",
        "> 一条有价值的测试必须在实现有 bug 时**真的会失败**（红→绿），并且预期结果由业务规则独立心算得出，而不是复制被测代码再算一遍。"
      ].join("\n"),
      think: {
        question: "为什么不能在测试里用 `countPassing` 自己的逻辑重新算一遍 `expected`，然后拿来和 `countPassing` 比对？",
        answer: "如果预期值也用了同一套有 bug 的公式，错误会被互相抵消，测试永远显示 `PASS` 却毫无保护力；预期值必须是人工或独立规则确定的“黄金真值”。"
      }
    },
    13: {
      hint: "`average` 先判 `scores.empty()` 返回 `0.0`，否则用 `static_cast<double>(total) / scores.size()` 避免整数除法截断；`countPassing` 统计 `>= 60`。",
      addendum: [
        "| 边界输入 | 期望输出 | 容易踩的坑 |",
        "| --- | --- | --- |",
        "| 空输入 | `0 0.00 0` | 忘记判空导致除以 `0` 输出 `nan` |",
        "| `59 60 83 84` | `4 71.50 3` | 两个整数相除 `286 / 4` 变成 `71` 而非 `71.50` |",
        "| `90 72abc` | `invalid` | 仅用 `cin >> int` 会放过前半段数字 |",
        "",
        "> [!WARN] C++ 整数除法陷阱",
        "> `total` 是 `int`（或 `long long`）、`scores.size()` 是 `size_t`，两者直接相除会丢掉全部小数位！务必先 `static_cast<double>(total)` 再做除法。"
      ].join("\n"),
      think: {
        question: "在 `average(const std::vector<int>& scores)` 里，为什么应该用 `static_cast<double>(total)` 而不是 C 风格强转 `(double)total`？",
        answer: "`static_cast` 语义明确、只允许安全的常规转换且方便在代码库中检索；C 风格强转 `(T)x` 权限过大，甚至会悄悄去掉 `const` 或做危险的指针强转。"
      }
    },
    14: {
      hint: "先 `if (!(std::cin >> n)) return 0;`，循环内用 `std::getline(std::cin >> std::ws, line)` 读行；`pos = line.find('=')`，若 `pos == std::string::npos || pos == 0` 输出 `invalid`。",
      addendum: [
        "| 拆串方法 | 返回值 / 参数含义 | 常见易错点 |",
        "| --- | --- | --- |",
        "| `std::getline(in >> std::ws, s)` | 读取整行含空格文本 | `>> std::ws` 吃掉上次 `>> n` 留下的换行符 |",
        "| `s.find('=')` | 首个匹配下标，找不到为 `npos` | 必须与 `std::string::npos` 比较，别写 `< 0` |",
        "| `s.substr(pos, len)` | 从 `pos` 起取 `len` 个字符 | 第二参是**长度**而非结束下标；省略则取到末尾 |",
        "",
        "> [!WARN] `std::string::npos` 不要存进 `int`",
        "> `find()` 返回无符号 `size_t`；若截断成 `int` 或写成 `pos >= 0` 来判断是否找到，不仅丧失语义还会埋下类型转换隐患，统一用 `auto pos` 搭配 `!= std::string::npos`。"
      ].join("\n"),
      think: {
        question: "如果某行配置文本本身就是纯空行或需要保留值开头空格，使用 `std::cin >> std::ws` 和在读完 `n` 后只调用一次 `std::cin.ignore(...)` 有什么不同？",
        answer: "`>> std::ws` 会跳过每行前面所有空白（包括空行与前导空格）；如果业务要求保留空行或前导空格，应在 `std::cin >> n` 后用 `std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n')` 只清掉数字行尾的换行。"
      }
    },
    15: {
      hint: "`Task` 构造函数用初始化列表 `: title(std::move(t)), priority(p)`；`weight()` 用 `switch (priority)` 分别返回 `1`、`2`、`3`。",
      addendum: [
        "| 语法特性 | 传统 C 风格写法 | 现代 C++17 推荐写法 |",
        "| --- | --- | --- |",
        "| 枚举类型 | `enum Priority { Low };`（污染外层命名） | `enum class Priority { Low };`（强作用域，防隐式转 `int`） |",
        "| 成员初始化 | 在构造函数 `{}` 体里二次赋值 | `: title(std::move(t)), priority(p)` 直接原地构造 |",
        "| 默认访问权限 | `class` 默认 `private` | `struct` 默认 `public`，适合轻量数据模型 |",
        "",
        "> [!TIP] 初始化列表的真实顺序",
        "> 成员初始化永远按**类定义里字段的声明顺序**执行，而不是按构造函数冒号后面的书写顺序；保持两者顺序一致可消除编译器告警与隐蔽 bug。"
      ].join("\n"),
      think: {
        question: "为什么 `Task(std::string t, Priority p) : title(std::move(t)), priority(p) {}` 里按值收 `std::string t` 再 `std::move` 是常见惯用法？",
        answer: "调用方传临时右值时只触发零拷贝移动，传左值时也只需一次拷贝加一次廉价移动；用一份构造函数就能同时优雅兼容左值和右值实参。"
      }
    },
    16: {
      hint: "`Rect::area() const override` 返回 `w * h`，`Triangle::area() const override` 返回 `0.5 * b * h`；`addArea` 内写 `total += shape.area();`。",
      addendum: [
        "| 多态关键字 | 写在哪里 | 作用说明 |",
        "| --- | --- | --- |",
        "| `virtual ~Shape() = default;` | 基类析构函数 | 确保经由基类指针销毁派生对象时完整析构 |",
        "| `virtual double area() const = 0;` | 基类纯虚函数 | 抽象类不能直接实例化，强制派生类实现 |",
        "| `override` | 派生类重写方法末尾 | 让编译器核对签名（如漏写 `const` 会立刻报错） |",
        "",
        "> [!WARN] 对象切片（Object Slicing）陷阱",
        "> 多态必须通过**基类引用（`const Shape&`）或智能指针（`std::unique_ptr<Shape>`）**调用；若按值写成 `void addArea(Shape shape)`，派生类特有字段会被直接切掉，多态随之失效。"
      ].join("\n"),
      think: {
        question: "如果基类 `Shape` 忘了给析构函数加 `virtual`，通过 `std::unique_ptr<Shape> p = std::make_unique<Rect>(3, 4);` 释放对象会发生什么？",
        answer: "销毁 `p` 时只会按静态类型 `Shape` 析构，构成未定义行为（UB），派生类持有的资源（如字符串、缓冲区）可能完全得不到释放；所有多态基类都必须声明虚析构函数。"
      }
    },
    17: {
      hint: "用 `uniqueTags.insert(tag)` 自动去重排序，`++userCounts[user]` 统计次数；查询目标时用 `auto it = userCounts.find(target)` 避免写入多余 0 项。",
      addendum: [
        "| 容器 | 底层结构 | 查找复杂度 | 是否有序 | 典型用途 |",
        "| --- | --- | --- | --- | --- |",
        "| `std::map` / `std::set` | 红黑树 | O(log n) | 按键升序 | 需要按字典序/大小顺序遍历结果 |",
        "| `std::unordered_map` | 哈希表 | 均摊 O(1) | 无序 | 纯计数、高频查表、不关心输出顺序 |",
        "| `std::unordered_set` | 哈希表 | 均摊 O(1) | 无序 | 快速去重与成员存在性判断 |",
        "",
        "> [!TIP] 组合使用各取所长",
        "> 本题把 `unordered_map`（O(1) 计数）和 `set`（自动去重 + 字典序输出）组合起来，正是真实工程里按访问模式选容器的标准示范。"
      ].join("\n"),
      think: {
        question: "既然 `unordered_map` 均摊查找只要 O(1)，为什么我们不把所有 `std::map` 都无脑换成 `std::unordered_map`？",
        answer: "`std::map` 天然有序且支持范围查询（`lower_bound`）、性能稳定无哈希退化风险，小数据量下内存占用往往也更紧凑；需要有序遍历或范围检索时选 `map`，只要纯哈希查找才选 `unordered_map`。"
      }
    },
    18: {
      hint: "遍历用 `for (const int& x : nums) { if (x % 2 == 0) return &x; }`，未找到返回 `nullptr`；绝不能返回按值拷贝循环变量的地址。",
      addendum: [
        "| 对比维度 | 引用 `const int&` | 裸指针 `const int*` |",
        "| --- | --- | --- |",
        "| 能否为空 | 不能（必须绑定有效对象） | 可以为 `nullptr`（表达“未找到”） |",
        "| 能否重新指向 | 绑定后不可改指 | 可以随时改指其他地址 |",
        "| 现代 C++ 角色 | 默认首选的参数/别名方式 | 仅做**非拥有观察者**，不负责 `delete` |",
        "",
        "> [!WARN] 悬垂指针（Dangling Pointer）红线",
        "> - 绝不返回局部变量地址或 `for (int x : nums)` 值拷贝变量的地址 `&x`。",
        "> - `std::vector` 发生 `push_back` 扩容后，此前指向其元素的裸指针和引用都会立即失效！"
      ].join("\n"),
      think: {
        question: "为什么 C++11 起要用 `nullptr` 而不是旧代码里的 `NULL` 或 `0` 表示空指针？",
        answer: "`NULL` 在 C++ 中通常展开成整数 `0`，在函数重载 `f(int)` 与 `f(int*)` 间容易误匹配到整数版；`nullptr` 具有独立的 `std::nullptr_t` 类型，绝不会与整数混淆。"
      }
    },
    19: {
      hint: "循环 `while (std::cin >> x)` 中每次 `auto current = std::make_unique<int>(x);`，累加 `*current`，若 `!best || *current > *best` 则 `best = std::move(current);`。",
      addendum: [
        "| 智能指针 | 所有权模型 | 能否拷贝 | 典型用途 |",
        "| --- | --- | --- | --- |",
        "| `std::unique_ptr<T>` | 独占所有权（零额外开销） | 不能，只能 `std::move` | 90% 堆对象默认首选、多态对象工厂 |",
        "| `std::shared_ptr<T>` | 引用计数共享所有权 | 可以（原子增减计数） | 多个独立模块真正共享同一对象生命周期 |",
        "| `std::weak_ptr<T>` | 弱观察引用 | 可以（不增加计数） | 打破 `shared_ptr` 循环引用防内存泄漏 |",
        "",
        "> [!TIP] 为什么首选 `std::make_unique` 而非手写 `new`",
        "> `std::make_unique<T>(...)` 既让代码里彻底看不到裸 `new` / `delete`，也能避免函数参数求值顺序引发的异常安全泄漏。"
      ].join("\n"),
      think: {
        question: "执行 `best = std::move(current);` 之后，原来 `best` 指向的旧内存会泄漏吗？`current` 会变成什么？",
        answer: "完全不会泄漏：`unique_ptr` 的移动赋值运算符会自动释放 `best` 原先拥有的旧对象，再接管 `current` 的内存；同时 `current` 自动置为 `nullptr`。"
      }
    },
    20: {
      hint: "写出 `template <typename T> T clampValue(const T& val, const T& low, const T& high)`，按 `< low`、`> high`、其余三支返回，并用 `int` 和 `double` 各调用一次。",
      addendum: [
        "| 机制对比 | 函数重载 | 函数模板 `template <typename T>` |",
        "| --- | --- | --- |",
        "| 代码复用 | 每种类型手写一份 | 只写一份通用逻辑，编译期按需实例化 |",
        "| 类型推导 | 支持一定隐式转换 | 同一个 `T` 要求各实参类型严格一致 |",
        "| 运行期开销 | 零开销 | 零开销（生成的代码与手写完全等价） |",
        "",
        "> [!WARN] 模板实参类型不一致",
        "> 直接调用 `clampValue(5, 0.0, 10.0)` 会编译失败——编译器无法决定 `T` 究竟是 `int` 还是 `double`。此时应统一实参类型或显式指定 `clampValue<double>(5, 0.0, 10.0)`。"
      ].join("\n"),
      think: {
        question: "为什么 `clampValue` 内部优先只使用 `<` 比较（`val < low`、`high < val`）而不是混用 `<=`、`>`？",
        answer: "STL 泛型算法（如 `std::sort`、`std::clamp`）约定仅依赖 `<`（严格弱序），这样自定义结构体只要重载了 `operator<`，就能无缝接入所有泛型算法。"
      }
    },
    21: {
      hint: "`safeDivide` 判断 `if (b == 0.0) return std::nullopt;` 否则返回 `a / b`；调用处写 `if (auto q = safeDivide(a, b))` 再用 `*q` 取值。",
      addendum: [
        "| 错误处理手段 | 适用场景 | 优点与注意 |",
        "| --- | --- | --- |",
        "| `std::optional<T>` | “可能查不到 / 无结果”的常规分支 | 零堆分配，类型系统强制调用方判空 |",
        "| `try / catch` 异常 | 罕见致命错误、需跨多层调用栈上报 | 正常路径几乎零开销，但别拿异常当普通 `if` 用 |",
        "| `.value_or(def)` | 无值时直接回退默认值 | 一行写法简洁安全，无需手写 `if / else` |",
        "",
        "> [!WARN] 勿对空的 `std::optional` 直接解引用",
        "> 对空 `optional` 执行 `*opt` 是未定义行为（UB）；务必先 `if (opt)` 判空，或用 `opt.value()`（空时抛 `std::bad_optional_access`）/ `opt.value_or(fallback)`。"
      ].join("\n"),
      think: {
        question: "当需要不仅表达“失败了”，还要把“具体失败原因（错误码或错误信息）”一起返回给调用方时，光用 `std::optional<T>` 够吗？现代 C++ 有什么进化方案？",
        answer: "`std::optional<T>` 只能表达有值或空，无法携带错误详情；C++23 引入了 `std::expected<T, E>`，能在不抛异常的前提下同时在类型里承载成功值 `T` 或错误原因 `E`。"
      }
    },
    22: {
      hint: "用 `[k](int x) { return x >= k; }` 配 `std::count_if`；`std::accumulate` 第三参传 `0LL` 防溢出；`std::sort` 传 `[](int a, int b) { return a > b; }` 降序。",
      addendum: [
        "| Lambda 捕获写法 | 含义 | 风险提示 |",
        "| --- | --- | --- |",
        "| `[]` | 不捕获任何外部局部变量 | 最纯净，甚至可退化为普通函数指针 |",
        "| `[k]` / `[=]` | 按值拷贝捕获（内部默认只读） | 安全无生命周期风险，小变量首选 |",
        "| `[&total]` / `[&]` | 按引用捕获外部变量 | 若 Lambda 离开当前作用域后才执行，会造成悬垂引用 |",
        "",
        "> [!WARN] `std::sort` 比较器严禁写 `>=` 或 `<=`",
        "> 比较函数必须满足**严格弱序**：两数相等时必须返回 `false`（写 `a > b` 而非 `a >= b`），否则在有重复元素时可能触发越界崩溃！"
      ].join("\n"),
      think: {
        question: "为什么 `std::accumulate(v.begin(), v.end(), 0)` 在大数组求和时会悄悄溢出，仅仅把 `0` 改成 `0LL` 就能解决？",
        answer: "`std::accumulate` 的返回类型和内部累加器类型完全由第三个初始值参数推导：`0` 推导出 32 位 `int`，而 `0LL` 推导出 64 位 `long long`。"
      }
    },
    23: {
      hint: "`takeNote` 内写 `inbox.push_back(std::move(note));`，`main` 中把组装好的笔记用 `takeNote(inbox, std::move(note));` 移入容器。",
      addendum: [
        "| 语义对比 | 拷贝 `inbox.push_back(note)` | 移动 `inbox.push_back(std::move(note))` |",
        "| --- | --- | --- |",
        "| `vector` 堆内存 | 重新申请并逐个复制全部元素 O(n) | 直接转交底层指针与长度 O(1) |",
        "| 原对象 `note` 状态 | 内容完好无损 | 处于“有效但未指定状态”（可重置或析构） |",
        "| 零法则（Rule of Zero） | 组合标准库类型时自动正确 | 无需手写析构、拷贝或移动函数 |",
        "",
        "> [!WARN] 被 `std::move` 后的对象不要再读取原值",
        "> `std::move` 本身**不做任何字节搬运**，它只是把左值强转为右值引用，让接收方选择移动构造。移走后除非重新赋值或清空，否则不要再假设 `note.tags` 里还有旧数据。"
      ].join("\n"),
      think: {
        question: "如果把函数参数写成 `const Note&& note`，调用 `std::move(note)` 还能真正触发移动构造吗？",
        answer: "不能！移动构造需要修改源对象的内部指针并将其置空，无法绑定到 `const` 对象，结果会静默退化成昂贵的深拷贝。右值引用参数不要加 `const`。"
      }
    },
    24: {
      hint: "`findById` 用 `std::find_if` 返回指针；`add` 先查重再 `push_back`；`complete` 找到则改 `done = true`；`summary` 用 `std::count_if` 计数并对待办 `std::sort`（`priority` 降序、`id` 升序）。",
      addendum: [
        "| 结课后现代 C++ 进阶路线 | 代表特性（C++20 / C++23） | 解决什么工程问题 |",
        "| --- | --- | --- |",
        "| `std::ranges` 管道 | `views::filter` / `ranges::sort(v)` | 免手写 `begin()/end()`，组合查询更清晰 |",
        "| `std::span<T>` | 轻量连续内存视图 | 统一接收数组与 `vector`，零拷贝切片 |",
        "| `concepts` 约束 | `template <std::integral T>` | 让模板报错从百行天书变成一行精准提示 |",
        "| `std::expected<T, E>` | 携带错误详情的返回值 | 无异常开销的显式错误处理 |",
        "",
        "> [!TIP] 排序双关键字写法",
        "> 同优先级按 `id` 升序、不同优先级按 `priority` 降序，用 `if (a.priority != b.priority) return a.priority > b.priority; return a.id < b.id;` 清晰满足严格弱序。"
      ].join("\n"),
      think: {
        question: "在 `TaskBoard` 中，为什么私有辅助方法 `findById` 返回内部裸指针 `Task*`，而对外公开的 `find(int id) const` 却返回 `std::optional<Task>` 值副本？",
        answer: "外部拿到指向 `vector` 内部元素的裸指针非常危险——一旦后续再调用 `board.add(...)` 触发 `vector` 扩容，外部指针就会立刻悬垂；对外返回 `std::optional<Task>` 副本彻底隔离了内部内存生命周期。"
      }
    }
  };

  window.CPP_LESSONS.forEach((lesson) => {
    const patch = CPP_ENRICHMENTS[lesson.id];
    if (!patch) return;
    if (patch.hint) lesson.hint = patch.hint;
    if (patch.addendum && /^### 实战挑战\s*$/m.test(lesson.tutorial)) {
      lesson.tutorial = lesson.tutorial.replace(/\n(?=### 实战挑战\s*$)/m, `\n\n${patch.addendum}\n\n`);
    }
    if (patch.think) lesson.think = patch.think;
  });
})();
