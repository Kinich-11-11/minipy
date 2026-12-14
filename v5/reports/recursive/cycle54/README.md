# MiniPy 递归改进 · 第 54 轮

[下载 SB3](../../../../MiniPy_v5.4_round91_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_54_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`171cb1ac162dcef369caf86db6ad08f35a7b9055`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 7 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`deeeb2606e840cd2278f2f7aa9827bc417080f22f9c60f3e13b05648397815ef`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=f353b8665623166df2b00576ba6ce63b9fc96ca4c6d4cc2df1aa9a87193d1a8d MINIPY_CYCLE=54 node build.cjs BASE.sb3 OUT.sb3 patches/class_method_restore.cjs patches/inplace_xor.cjs patches/items_intersection.cjs patches/round_callable.cjs
```

C54-O-003/004: invoke native round with the actual positional arity in map and unary key callback dispatch. Preserves custom __round__ and ordinary numeric callback paths. Both originals plus 80 focused matched. Direct round syntax, general descriptor lookup and numeric rounding precision limits were not changed.
C54-O-009: dispatch direct binary dict_items operands through the existing live view projection and set normalization, preserving item tuples. Original plus 80 focused matched. No generalized reflected operator or view iteration changes.
C54-O-022/024/025: object ^= now tries __ixor__ and writes back the result to the captured target, including subscripts, without changing ordinary binary XOR. Three originals plus 89 focused matched. No general changes to references from arbitrary function-returned containers.
C54-O-035: restore a live ordinary class declaration to its own original name and remove obsolete replacement dispatch. The original and 76/80 focused matched; four pre-existing cross-owner method assignment discrepancies remained unchanged. No finally or decorator change.
All independent patches were byte-repeatable.
