# MiniPy 递归改进 · 第 67 轮

[下载 SB3](../../../../MiniPy_v5.4_round104_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_67_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`19fd729ad8b8986565eac2e2837c13fbb15f860c`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 7 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`5b016981bba75db85d0c9514756688d52d269151bbf7262dba15253a2513a2e2`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=25515cf4daaab3f704214355c679223d09896ce74c02c291cd0e45df9402fea2 MINIPY_CYCLE=67 node build.cjs BASE.sb3 OUT.sb3 patches/getattr_callable.cjs patches/nested_format_kwargs.cjs patches/object_inplace_power.cjs
```

C67-O-003: invoke the result of a declared __getattr__ after the terminal method lookup miss, once only, preserving earlier instance, class and descriptor dispatch. Original and 68 focused passed. Not arbitrary dynamic hooks, metaclasses or full __getattribute__.
C67-O-017: support ordinary str.format mapping expansion preserving reference arguments and evaluate nested format fields before __format__. Original and 89 focused checks passed. Does not add general *args, saved bound format, or dynamic keys descriptors.
C67-O-036..040: object **= tries __ipow__ before normal/reflected fallback and uses captured target/key/RHS on assignment. Five originals and 109 focused checks passed. Ordinary scalar and big-number power paths retained; complex nested descriptor/MRO combinations not asserted.
All isolated builds repeated byte-identically.
