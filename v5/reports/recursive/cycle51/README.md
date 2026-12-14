# MiniPy 递归改进 · 第 51 轮

[下载 SB3](../../../../MiniPy_v5.4_round88_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_51_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`fae5a307ea4a6064e13e9b735b72e587e2336450`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 298 | 300 |
| 运行报错 | 2 | 0 |

从未通过到逐行一致：2 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`150cff1b18e282096a1b9447bed108dbae90a110fba80e8f1f703218f74f39e3`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=512e682d45ac53b051cdd538678bb80b74959df1c41587dc78eeb85909654ccc MINIPY_CYCLE=51 node build.cjs BASE.sb3 OUT.sb3 patches/format_map.cjs patches/lazy_filter_bound.cjs
```

C51-O-002: direct str instance format_map dispatch shares existing field scanning and formatting. Lookup occurs at field evaluation time without flattening object identity, so empty specs and custom __format__ work. The original and 63 focused cases matched CPython. Saved bound/unbound forms and general star arguments are outside this change.
C51-O-020: filter timing was already correct; materializing the iterator into a new list incorrectly inherited a reference from a predicate callback, so case-insensitive host comparison could alias ['Fig'] to ['fig']. Clear that outer reference at materialization; retained item identity and lazy timing are unchanged. Original plus 50 focused passed. Both isolated builds were byte-repeatable.
