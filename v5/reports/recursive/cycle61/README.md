# MiniPy 递归改进 · 第 61 轮

[下载 SB3](../../../../MiniPy_v5.4_round98_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_61_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`7baaf1b34154adc156b7425219718e928c09322d`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 298 | 300 |
| 运行报错 | 2 | 0 |

从未通过到逐行一致：2 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`3f8ec9d59f7a0e479bb15f33616092e92c375701a286081383f51ad33155d247`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=4640ef519a6644a58df08cce0d5878a94aa489736850aef4ef839c904834983c MINIPY_CYCLE=61 node build.cjs BASE.sb3 OUT.sb3 patches/property_list_iadd.cjs
```

C61-O-011/014: extend the existing direct instance-attribute live-list path from *= to +=. The getter's list is mutated in place before a successful setter, which runs once. If the iterable fails midway, preserve already appended items and skip the setter. Both originals and 96 independent focused controls matched CPython; isolated rebuilds byte-identical. The C60 direct list-attribute += alias probe now passes, but getter rebinding of the owner, reference-free temporary lists and list subclasses are not asserted.
