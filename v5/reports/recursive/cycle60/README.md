# MiniPy 递归改进 · 第 60 轮

[下载 SB3](../../../../MiniPy_v5.4_round97_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_60_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`b5ac1ca6143bf88a1f30cea91251150abec9b037`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 4 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`4640ef519a6644a58df08cce0d5878a94aa489736850aef4ef839c904834983c`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=c61cf0478aa3ee094d5399a10159aca539b3ae1b6375d32f54e502b427fd0d2e MINIPY_CYCLE=60 node build.cjs BASE.sb3 OUT.sb3 patches/generator_super.cjs patches/genexpr_live_list.cjs patches/object_imul_alias.cjs
```

C60-O-014/020: restore the saved receiver when advancing a bound generator method so zero-argument super uses its instance and lexical class. Both originals plus 80 focused controls matched. General classmethod/unbound/rebinding semantics are not claimed.
C60-O-027: repeat a live list held directly in an instance attribute in place, preserving aliases. The outer __imul__ was already dispatched correctly. Original plus 96/97 focused passed; the existing direct list-attribute += alias issue remains.
C60-O-035: a generator expression over a directly named list follows the originally captured live list, observing later slot replacement while preserving earlier yielded bound methods and nested references. Original plus 87 focused passed. This covers one for clause with at most one filter, not all generator expressions.
All three isolated patches repeated byte-identically.
