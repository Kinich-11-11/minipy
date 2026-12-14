# MiniPy 递归改进 · 第 42 轮

[下载 SB3](../../../../MiniPy_v5.4_round79_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_42_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`55876f57889735891fd2a08a0b8a71876669cbee`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 298 | 300 |
| 运行报错 | 1 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：2 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`7a6041926de8198c07061f0139e1922bf7c73f784461c42848d30fd1855143c0`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=190ce6bb5c2693d4138784e532ba4d4553b60c306dfbc0c502dc5d945c28184d MINIPY_CYCLE=42 node build.cjs BASE.sb3 OUT.sb3 patches/lazy_source.cjs patches/walk_steps.cjs
```

### Lazy generator expressions over custom iterators (C42-O-001)

The existing lazy path required a flat unpack target; a simple name over an ordinary instance or an existing cursor could fall back to eager materialization. Allow those source types into the existing iterator acquisition and lazy pull path, so this program consumes only the depth values it requests. The unchanged original prints `11 [-1, 2, 8]`. The isolated patch passed 49/53 additional controls with no new regressions. The other four controls exposed a pre-existing method-return boundary where some generator expressions over `range` return lists; that is outside this fix and the official round counts.

### Prefix not over a numeric comparison chain (C42-S-043)

The fast numeric parser treated `not 0 <= pos < limit` as `(not 0) <= pos < limit`. Compile the complete two-comparison chain before negating, preserving short-circuiting and single evaluation of the middle expression. The unchanged original and 69 focused controls pass (24/70 on Round78).
