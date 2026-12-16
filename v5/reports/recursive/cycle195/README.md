# MiniPy 递归改进 · 第 195 轮

[下载 SB3](../../../../MiniPy_v5.4_round232_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_195_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`176a2318c528ab1a54fe9e9d23a903f80a43d138`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 288 | 300 |
| 运行报错 | 9 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：12 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`747c0bafe7f3eed3e608291c10592d1bb54edac5a4dcedfed931252c29adc1bc`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=4e875a07b0799f95e11710badb5aeb0653c9fd046287a2a2d5a9a7f162ba0fd0 MINIPY_CYCLE=195 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C195 / Round 232 repair notes

R231 baseline: 288/300 exact, 9 terminal errors and 3 output mismatches. No incomplete originals. Frozen original sources and CPython expectations stayed unchanged.

- O027/V009/V022: dictionary augmented subscript rechecks a procedural hash at store time, without replaying the RHS. Dictionary key intersection over a user sequence checks live membership as items arrive. Native list pop retains the receiver across argument evaluation and uses its current length after index coercion.
- O008/O026/O039: a saved dict method exposes the actual original receiver after rebinding; set difference_update streams removals and keeps completed ones after a source error; bytearray subclasses use the correct native backing for item assignment during stream extension rather than discarding side effects.
- O001/O012/O049: for the verified ordinary single-inheritance layouts, base reassignment updates current descendant method resolution without rebinding already saved callables. Class patterns resolve metatype __match_args__ once and retain the captured object.
- V007: unary plus uses the actual special-method descriptor and preserves the returned iterator for starred calls.
- P001: two recursive yield-from operands are evaluated in order without replay; typed results and existing cleanup survive suspension.
- V032: a yielded condition resuming normally uses normal truth handling; injected errors run the existing finally and catch without executing the conditional branch.

All twelve unchanged originals passed in isolated compiled TurboWarp verification. Existing diagnostic gaps in bytes-subtype indexing, some unusual getter spellings, and reserved-name parsing were kept separate from passing evidence. No general dynamic layout or full suspended-expression support is claimed.
