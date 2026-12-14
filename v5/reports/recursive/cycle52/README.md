# MiniPy 递归改进 · 第 52 轮

[下载 SB3](../../../../MiniPy_v5.4_round89_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_52_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2a8df88b9082a97efa9d41435035c43131883aa6`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 4 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`5f703704be2ea8e9de8d4ea7691228cc0f2d68b2df3903b34aa99339d4675858`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=150cff1b18e282096a1b9447bed108dbae90a110fba80e8f1f703218f74f39e3 MINIPY_CYCLE=52 node build.cjs BASE.sb3 OUT.sb3 patches/list_subclass_append.cjs patches/live_dict_values.cjs
```

C52-O-014: explicit dict_values iterators keep the backing dictionary reference and refresh live values. Updating an existing key is visible to a later next(), with proper mutable-item identity and persistent exhaustion. Original output 5 12; all 74 focused controls passed. This is not a rewrite of all dictionary views. Per-step refresh can cost more on large dictionaries.
C52-O-031, C52-O-032, C52-O-035: append, extend, pop, slice snapshots and saved bound methods already had the expected side effects. The shared failure was list-subclass equality. Add inherited equality/inequality slots for comparisons with a native list or another list subclass without rewriting mutation. The originals and 70/71 focused controls passed without regression. Native [1] == [True] remains a pre-existing discrepancy and is not counted as a pass.
