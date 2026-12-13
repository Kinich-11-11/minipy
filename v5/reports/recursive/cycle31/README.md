# MiniPy 递归改进 · 第 31 轮

[下载 SB3](../../../../MiniPy_v5.4_round68_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_31_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`56f6ad951b5998caddb7c6309c2c899e811eb9c4`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`e4c7d9ed84c272df4df094f5630234bb55fff3a9d7d8afac9ffbf6d9efbcc631`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=2587b5aeba87fe8e47c29b07086bff118689330eb16b5590b84588b33e2ceeba MINIPY_CYCLE=31 node build.cjs BASE.sb3 OUT.sb3 patches/set_identity.cjs
```

- C31-O-001: set identity comparisons now track object references instead of treating equal contents as evidence of a shared reference. The fix covers aliased attributes, fresh and empty sets, parenthesized operands and chained comparisons. The original three lines match CPython; 35 focused controls also passed (36/36 including original, up from 6/36 on the baseline). No source or expected output changes.
