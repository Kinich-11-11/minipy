# MiniPy 递归改进 · 第 57 轮

[下载 SB3](../../../../MiniPy_v5.4_round94_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_57_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`258d3baca2d353aacf95a4c9b9a480d599259f95`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 291 | 300 |
| 运行报错 | 8 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：9 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`5fd726b6f7315ccfc8fac82fe68fa0dd4af9ab49ecff33a78909d4e6064495c8`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=63dd34e5a618faee4dac1dc557f445e85cf60dd6e3f011df587ceb1aad81c5fe MINIPY_CYCLE=57 node build.cjs BASE.sb3 OUT.sb3 patches/builtin_pow_format.cjs patches/print_live_reference.cjs patches/sequence_exhaustion.cjs patches/sort_reflected_gt.cjs
```

C57-O-006,007,009,010,029: dispatch direct pow through the object power protocol before numeric rejection and route native pow/format callbacks through the ordinary lazy map cursor. Respect arity and captured mutable identity, including custom three-argument pow. Five originals and 103 independent focused controls matched CPython. Keyword and general star expansion were not extended.
C57-O-016,019: sequence fallback now recognizes IndexError subclasses as exhaustion. Reuse the cursor rather than recalculate from error text, preserve __iter__ preference and sticky exhaustion. Both originals and 87 focused passed; no reverse iterator/slice expansion.
C57-O-031: sorted/list.sort use stable rich comparison on ordinary object pairs, with reflected __gt__ when __lt__ is absent or declines. Original and 76 focused matched. Stable insertion-sort comparison count is not necessarily identical to CPython for long lists; no global comparator change.
C57-O-042: print captures references once, renders after argument evaluation, and restores nested print state on exceptions. It no longer freezes a recognized mutable attribute reference before a later argument modifies it. Original and 93 focused passed; expressions without reference tracking, file and flush not covered.
All isolated rebuilds were byte-identical.
