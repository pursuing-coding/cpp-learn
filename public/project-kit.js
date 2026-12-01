const CppProject = (() => {
  function checksum(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) {
      crc ^= byte;
      for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
    return (crc ^ 0xffffffff) >>> 0;
  }

  function zip(files, folder = "score-stats") {
    const encoder = new TextEncoder();
    const chunks = [];
    const directory = [];
    let offset = 0;
    let directorySize = 0;
    for (const [name, content] of Object.entries(files)) {
      const filename = encoder.encode(folder + "/" + name);
      const data = encoder.encode(content);
      const crc = checksum(data);
      const header = new DataView(new ArrayBuffer(30));
      header.setUint32(0, 0x04034b50, true);
      header.setUint16(4, 20, true);
      header.setUint16(6, 0x0800, true);
      header.setUint16(12, 33, true);
      header.setUint32(14, crc, true);
      header.setUint32(18, data.length, true);
      header.setUint32(22, data.length, true);
      header.setUint16(26, filename.length, true);
      chunks.push(header.buffer, filename, data);

      const entry = new DataView(new ArrayBuffer(46));
      entry.setUint32(0, 0x02014b50, true);
      entry.setUint16(4, 20, true);
      entry.setUint16(6, 20, true);
      entry.setUint16(8, 0x0800, true);
      entry.setUint16(14, 33, true);
      entry.setUint32(16, crc, true);
      entry.setUint32(20, data.length, true);
      entry.setUint32(24, data.length, true);
      entry.setUint16(28, filename.length, true);
      entry.setUint32(42, offset, true);
      directory.push(entry.buffer, filename);
      offset += header.byteLength + filename.length + data.length;
      directorySize += entry.byteLength + filename.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, directory.length / 2, true);
    end.setUint16(10, directory.length / 2, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, offset, true);
    return new Blob([...chunks, ...directory, end.buffer], { type: "application/zip" });
  }

  function pack(source) {
    return zip({
      "README.md": `# 成绩统计工具

把第 13 章的成绩统计程序改成读取文件的工具。解压后，在 score-stats 目录打开终端。下面的命令适用于 macOS 或 Linux 上的 Clang、GCC。

## 1. 先运行，再试一份坏数据

\`\`\`sh
c++ -std=c++17 -Wall -Wextra -Iinclude src/main.cpp src/score_stats.cpp -o scores
./scores data/scores.txt
./scores data/invalid.txt
\`\`\`

第一条结果是 \`4 71.50 3\`，依次是条数、平均分和及格人数。第二份文件的 \`72abc\` 无法解析，程序会在终端指出这条记录。把样例里的 59 改成 60，预测并核对结果。应得到 \`4 71.75 4\`。

## 2. 接入自己的方法，运行测试

course/main.cpp 保存下载时的原稿。把你写的 average 和 countPassing 函数替换到 src/score_stats.cpp。保留 include/score_stats.hpp 中的声明。src/main.cpp 负责读入和展示结果，tests/score_stats_test.cpp 使用同一份实现验证计算。

\`\`\`sh
c++ -std=c++17 -Wall -Wextra -Iinclude tests/score_stats_test.cpp src/score_stats.cpp -o score_tests
./score_tests
\`\`\`

## 3. 完成一个小功能

增加最高分。先决定空文件如何展示。有成绩时，样例的最高分应为 84。先写测试，再在头文件声明函数、在实现文件写计算、在入口中追加输出。重新编译，试样例和空文件。

把源码、样例和这份说明交给另一个人，看看对方能否照着编译、测试和运行。
`,
      ".gitignore": "/scores\n/score_tests\n/scores.exe\n/score_tests.exe\n",
      "include/score_stats.hpp": `#pragma once

#include <vector>

double average(const std::vector<int>& values);
int countPassing(const std::vector<int>& scores);
`,
      "src/score_stats.cpp": `#include "score_stats.hpp"

double average(const std::vector<int>& values) {
    if (values.empty()) return 0.0;

    long long sum = 0;
    for (int value : values) sum += value;
    return static_cast<double>(sum) / values.size();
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
`,
      "src/main.cpp": String.raw`#include "score_stats.hpp"

#include <charconv>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <string>

int main(int argc, char* argv[]) {
    if (argc != 2) {
        std::cerr << "用法：scores <成绩文件>\n";
        return 2;
    }

    std::ifstream input(argv[1]);
    if (!input) {
        std::cerr << "无法打开成绩文件：" << argv[1] << '\n';
        return 1;
    }

    std::vector<int> scores;
    std::string token;
    while (input >> token) {
        int score = 0;
        const char* end = token.data() + token.size();
        const auto [next, error] = std::from_chars(token.data(), end, score);
        if (error != std::errc{} || next != end || score < 0 || score > 100) {
            std::cerr << "成绩应是 0 到 100 的整数：" << token << '\n';
            return 1;
        }
        scores.push_back(score);
    }
    if (!input.eof() || input.bad()) {
        std::cerr << "读取成绩文件失败。\n";
        return 1;
    }

    std::cout << scores.size() << ' ' << std::fixed << std::setprecision(2)
              << average(scores) << ' ' << countPassing(scores) << '\n';
}
`,
      "data/scores.txt": "59\n60\n83\n84\n",
      "data/invalid.txt": "90\n72abc\n",
      "tests/score_stats_test.cpp": String.raw`#include "score_stats.hpp"

#include <cassert>
#include <iostream>

int main() {
    assert(average({83, 84}) == 83.5);
    assert(average({}) == 0.0);
    assert(average({72}) == 72.0);
    assert(countPassing({59, 60, 100}) == 2);
    assert(countPassing({}) == 0);
    std::cout << "成绩计算测试通过\n";
}
`,
      "course/main.cpp": source
    });
  }

  function download(blob, filename) {
    const anchor = document.createElement("a");
    const url = URL.createObjectURL(blob);
    anchor.href = url;
    anchor.download = filename;
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }

  function packDrafts(lessonId, sources) {
    const files = Object.fromEntries(sources.map((source, index) => [
      index === 0 ? "current.cpp" : `version-${index}.cpp`, source
    ]));
    return zip(files, `chapter-${lessonId}-drafts`);
  }

  return { pack, packDrafts, download };
})();
