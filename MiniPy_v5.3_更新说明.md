# MiniPy v5.3 更新说明

2026-11-28

> 完整功能介绍见 [`MiniPy_v5.3_介绍.md`](MiniPy_v5.3_介绍.md)；按功能分类的系统手册见 [`MiniPy_v5.3_功能专辑.md`](MiniPy_v5.3_功能专辑.md)。

## 1. 交付物

| 项目 | 值 |
|---|---|
| 作品 | `MiniPy_v5.3.sb3` |
| 大小 | 2,425,286 字节 |
| SHA-256 | `DAC110716C68BF139C73FE8A4BBAFDB4C39ACF93B3008E23505BFE17D30839D97` |
| 积木 | 75,162 |
| 自定义过程 | 653 |
| DEMO | 30 个（1–24 短例，25–30 大程序） |
| HELP | 156 行输入，实际输出 157 行（含折行） |

v5.3 是在 v5.2 之上的**演示层与帮助层更新**：Stage 新增 `DemoText` 列表，Controller 改用数据驱动加载，HELP 重写；解释器核心、语言语义、上限值和 v5.2 的两个语义修复都保持不变。

## 2. 主要改动

### 2.1 12 个功能，每个 2 个短例

| # | 类别 | DEMO |
|---:|---|---|
| 1 | 基础语法与运算 | 1 Flow and decisions / 2 Operators and bits |
| 2 | 数字与类型 | 3 Big integers and floats / 4 Types and conversions |
| 3 | 字符串与格式化 | 5 Text methods / 6 Three format styles |
| 4 | 列表与元组 | 7 List methods and slices / 8 Tuples and unpacking |
| 5 | 字典与集合 | 9 Dictionary methods / 10 Sets and frozensets |
| 6 | 控制流与推导式 | 11 Loop control / 12 Comprehensions |
| 7 | 函数与闭包 | 13 Arguments and recursion / 14 Closures and decorators |
| 8 | 类与继承 | 15 Class basics / 16 Inheritance and MRO |
| 9 | 异常处理 | 17 Try and custom errors / 18 Groups and context |
| 10 | 生成器与迭代器 | 19 Yield and send / 20 Iterator tools |
| 11 | 内建函数与算法 | 21 Builtins in action / 22 Classic algorithms |
| 12 | 模块与输入输出 | 23 Numeric modules / 24 Text, data, input |

短例合计 24 个，全部是 ASCII 源码，覆盖大整数、复数、Unicode 风格字符串处理、字典视图、异常组、装饰器、C3 MRO、生成器 `send/close`、常用模块等。

### 2.2 6 个 100 行以上的混合大程序

| # | 标题 | 总行数 | 非空行 | 主要内容 |
|---:|---|---:|---:|---|
| 25 | Student grade report | 113 | 100 | 类、统计、排序、字典、异常、报告 |
| 26 | Text analysis report | 120 | 100 | 正则、词频、字母统计、排序、集合 |
| 27 | Bank account system | 145 | 129 | 继承、属性、自定义异常、转账、报表 |
| 28 | Matrix laboratory | 157 | 145 | 矩阵类、运算符重载、行列式、快速幂 |
| 29 | Checkout simulation | 175 | 158 | 类、队列、生成器、统计、日期、直方图 |
| 30 | Expression evaluator | 167 | 156 | 词法、调度场算法、RPN、异常、大整数 |

30 个 DEMO 合计约 1,400 行源码。

### 2.3 DEMO 的存储与加载方式

旧版把每个样例拆成几十个 `addtolist(Code, ...)` 积木。v5.3 改为数据驱动：

- Stage 新增全局列表 **`DemoText`**，共 30 项；每项是一段用 `\n`（反斜杠 + n）编码的多行源码；
- `Controller/example` 只做：
  1. `loadCode(item (demo) of DemoText)`；
  2. `status = "Demo " + demo`；
  3. `demo += 1`，超过 30 回到 1；
  4. 复位 `selected/page/hscroll/dirty`。
- `loadCode` 负责解码 `\n`、清空 `Code` 并写入编辑区。

这样做的好处：

- 增加/修改样例只需改 `DemoText` 的字符串，不必手工增删几十个积木；
- Controller 从 2,196 块降到更紧凑的演示加载链，项目总块数为 75,162；
- 每次 DEMO 切换仍会调用原有 `backup()`，撤销栈行为不变。

### 2.4 HELP 更新

HELP 从 133 行扩到 156 行输入，新增/修正：

- 首屏改为 **MiniPy v5.3**；
- 新增 **V5.3 DEMOS** 索引：1–24 的 12 组配对、25–30 的大程序主题；
- 修正“Output wraps at 30 cols”为 **26 cols**；
- 补充 NUMBERS、CONTAINERS、CONTROL 三屏；
- 模块屏补上 `cmath/statistics/random/datetime/re/json/collections/functools/itertools/heapq`；
- LIMITS 屏保持 1000 行 / 2000 字符 / 16384 值 / 2000 行控制台 / 50k–500k 步 / 512 递归 / 768 表达式深度。

### 2.5 版本标识

- 文件名为 `MiniPy_v5.3.sb3`；
- `meta.agent` 改为 `MiniPy v5.3 / 24 demos + 6 big programs + help`；
- HELP 首行与 DEMO 索引显示 v5.3；
- 解释器内部版本号/工作副本仍沿用 v5 系列，不做语言层迁移。

## 3. 验证

| 检查 | 结果 |
|---|---|
| 结构校验（`v5/validate.cjs`） | 533 个归档条目、积木树/父边/资源全部通过 |
| DEMO 1–30 实际点击加载 | 30/30 与 `DemoText` 源文本逐行一致，30→1 循环正确 |
| HELP 按钮 | 输出 157 行，首行为 `MiniPy v5.3` |
| DEMO 25 实际 RUN | 输出 35 行，`Grade report` 开头，RUN 正常结束 |
| 回归子集 | `main,semantic,objects,aliases` 40/40；此前 `main,semantic,dictviews,ascii,objects,aliases` 75/75 |
| 全部短例 | 23 个无输入短例与 CPython 3.14 逐字一致；24 号输入例按实际输入验证 |
| 6 个大程序 | 全部与 CPython 3.14 输出逐字一致 |

> 验证使用 stock scratch-vm 5.0.300、Node 22.19.0、CPython 3.14.10；真实 Scratch 编辑器的字体/键盘焦点仍建议在目标环境再点一遍。

## 4. 边界与备注

- v5.3 **没有修改语言语义**；v5.2 的字典视图、嵌套共享引用回写等修复原样保留。
- DEMO 源码保持 ASCII（含 5 号样例的 `casefold` 用 ASCII 文本演示）；Unicode 字符串能力仍在解释器中，只是样例代码不写入非 ASCII 字符，避免字形库显示问题。
- 29 号模拟程序使用 24 位顾客/24 分钟，控制在 v5 表达式深度上限内；它仍是 175 行的完整混合程序，不是语言限制的放宽。
- 30 号使用调度场算法而不是递归下降，避免深层递归；`**` 右结合、`//`/`%` 与一元负号均已覆盖。
- v5.3 仍是累计候选，不是 CPython 全量实现；完整语言边界见 `MiniPy_v5.2_介绍.md` 第 5 节。

## 5. 复现

构建脚本：`_work/build_v53.py`。输入：

- `_work/v53_demos.json`：24 个短例；
- `_work/v53_large.json`：6 个大程序；
- `_work/v53_help.txt`：HELP 文本；
- `MiniPy_v5.2.sb3`：基底。

```sh
python _work/build_v53.py
python _work/unzip_v53.py
node _work/validate_v53.cjs
```

输出 `MiniPy_v5.3.sb3`，SHA-256 以第 1 节为准。
