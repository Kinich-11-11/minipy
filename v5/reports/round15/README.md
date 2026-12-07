# MiniPy v5.4 Round 15 — 共性问题修复

日期：2026-12-08（Asia/Shanghai）。

基线：远端 main `d59f718e432011494bcd6ea47df406b7f138e951` 的 `MiniPy_v5.4_round14.sb3`，SHA-256 `06186dfe5a83d98277c80749475878d05b63ceaf814c0b027c0862d4142da17b`。

构建：`MiniPy_v5.4_round15.sb3`，2,812,895 字节，SHA-256 `5d84199fb11c3bdd0b35ad805e4c92020288a036571c26ffe002bb05ff30b86a`。

## 本轮新增通过的 18 个原始失败程序

| 共性修复 | 报告编号 | 数量 |
|---|---|---:|
| 已求值参数直接分派给回调，避免重新解释调用者源码；支持内置字符串方法 | 20、22、23、24、25 | 5 |
| 字典绑定方法及实例绑定方法可作为排序、最值 key | 12、16、60、63 | 4 |
| 正确解码声明时保存的容器默认参数，并保持默认值写回编码一致 | 10、11 | 2 |
| 函数元数据读写，优先读显式赋值的 `__name__` 和 `__doc__` | 30、31 | 2 |
| `min/max(iterable, default=...)` 仅在迭代器为空时使用默认值 | 9 | 1 |
| 集合代数支持多个 iterable 及星号展开字典视图 | 7 | 1 |
| 数值格式化接受布尔值 | 49 | 1 |
| `int()` 拒绝非整数形式的字符串 | 72 | 1 |
| `sorted(..., key=...)` 消费生成器和惰性迭代器 | 92 | 1 |
| **合计** | | **18** |

以上均运行原报告中的完整源码，对照原报告 CPython stdout、运行状态与调用栈，不以最小复现代替整程序验收。

## 回归与范围

- Round 14 的 31 个原始已修复程序：31/31 通过，无回退。
- 原报告中编号 34、73、75 在 Round 14 便已通过，但未计入当时的 31 例；本轮复核 3/3，不重复计入新增修复。
- 最终构建共运行 52 个原报告程序：52/52 通过，含本轮新增 18 例、上轮 31 例、补充复核 3 例。
- 本轮新增边界测试：12/12 通过。
- Round 13 边界测试：10/10 通过。
- Round 14 边界测试：13/14 通过；未通过为基线已经存在的字符串字面量直接链式调用问题。
- Traceback 测试：15/15 通过。
- 试验性跨帧容器引用改动造成旧用例 59、61 回退，因此未纳入此构建。
- 未重跑完整 1000 个程序，不推算全量通过率。

## 复现

```sh
node v5/tools/build-report-repairs-round15.cjs MiniPy_v5.4_round14.sb3 MiniPy_v5.4_round15.sb3
node v5/tests/round14-report.cjs MiniPy_v5.4_round15.sb3 MINIPY_FAILURE_REPORT_v5.4_traceback.md 7,9,10,11,12,16,20,22,23,24,25,30,31,49,60,63,72,92 round15-results.json
node v5/tests/run.cjs MiniPy_v5.4_round15.sb3 round15-boundaries.json round15-boundaries
node v5/tests/traceback-console.cjs MiniPy_v5.4_round15.sb3
```

详细验收记录见 `results.json`。
