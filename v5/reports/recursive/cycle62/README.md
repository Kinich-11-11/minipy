# MiniPy 递归改进 · 第 62 轮

[下载 SB3](../../../../MiniPy_v5.4_round99_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_62_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`7fe8e69713ed907e2923a159d09752d74875253d`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 7 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`d5bca3a06ba31258f517ca55a78a47886750a4dc327aa2733e445e335c6e4285`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=3f8ec9d59f7a0e479bb15f33616092e92c375701a286081383f51ad33155d247 MINIPY_CYCLE=62 node build.cjs BASE.sb3 OUT.sb3 patches/decorator_func_attrs.cjs patches/live_dict_items.cjs patches/multidel_keyerror.cjs patches/strict_zip_generator.cjs
```

C62-O-002: deletion order and KeyError.args were already correct. A failing nested pop in an append argument incorrectly wrote its receiver into the outer list, so preserve the outer target and suppress writeback on argument failure. Original and 103/107 focused matched; four older list.index exception-message discrepancies remain.
C62-O-006/008/009/010: strict zip initializes normal iterators with the existing protocol before lazy pulls. Pull left to right and stop before later sources when a middle input is exhausted. All four originals plus 92 focused passed. No generic iterator rewrite.
C62-O-037: register explicit dict_items cursor with the live owner and re-project each pull, preserving key/value references, size checks and exhaustion. Original and 73 focused passed. Direct unconverted loops and equal-size key replacement are outside scope; large dicts may cost more.
C62-O-049: allow already committed mutable function-attribute list/dict method updates to complete without incorrectly entering class/instance writeback. Original and 104 focused passed. Function dispatch, descriptors, decorators and recursive subscript assignment are unchanged.
All isolated rebuilds were byte-identical.
