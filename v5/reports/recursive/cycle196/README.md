# MiniPy 递归改进 · 第 196 轮

[下载 SB3](../../../../MiniPy_v5.4_round233_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_196_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2799d2d67f04731a1f00c8c18194b3fd1d20f9fb`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 295 | 300 |
| 运行报错 | 5 | 0 |

从未通过到逐行一致：5 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`f0eca46c098221b4931d27e8ed76bc63e39202394b8dc6b0773c6cab394dd958`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=747c0bafe7f3eed3e608291c10592d1bb54edac5a4dcedfed931252c29adc1bc MINIPY_CYCLE=196 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs
```

# C196 / Round 233 repair notes

R232 baseline: 295/300 exact, 5 terminal errors, no output mismatches or incomplete originals. All original sources and CPython expectations stayed frozen.

- O014: explicit str.format_map(template, mapping) uses the same per-field renderer as the bound string method. A prior field's formatting callback can change what the next field reads.
- P027: supported native properties of real integer subclasses read the original integer backing without invoking a custom conversion or overriding a user property.
- V032: capture the real augmented-assignment subscript receiver before awaiting its index. Lookup the old item and perform writeback only after the index arrives; close and injected errors do not write.
- V037: a sequence pattern binds its captures before a yielding guard. Resume tests the received value, continues at the next case if false, and does not repeat prior matching or getter effects.
- V049: a set comprehension hashes and inserts each callback-capable element in order. A failed insertion can leave an already-completed walrus binding without publishing a partial set or evaluating the next item. Reuses stored hash receipts on repeated tuple keys and keeps the native scalar normalization fast path.

All five unchanged originals matched in isolated compiled TurboWarp verification, in addition to independent scoped controls.
