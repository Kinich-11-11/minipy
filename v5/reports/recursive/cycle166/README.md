# MiniPy 递归改进 · 第 166 轮

[下载 SB3](../../../../MiniPy_v5.4_round203_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_166_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2ca1233869a1df12c11e4686452915993ba33494`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 289 | 300 |
| 运行报错 | 7 | 0 |
| 输出不同 | 4 | 0 |

从未通过到逐行一致：11 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`5d8f4d7bb8700628d12ffa8f93fbcb86711ffe4395fab9d2d566f4eed1bb6bc4`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=769e60dd7df884e0f791f46e4c8c3376abef7dd30dc9d3c90831d74a77fc4f0e MINIPY_CYCLE=166 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/generators.cjs patches/hash.cjs patches/numeric.cjs patches/properties.cjs
```

- N-044/O-031: retain canonical mutable values across reflected augmented subscript writeback and missing-attribute method fallback without synthesizing an attribute.
- N-048: enforce float conversion's result type and only try the index protocol when the float slot is absent.
- O-001: resolve inherited hash descriptors and retain insertion hashes on the verified set paths, keeping ordinary element identity across native operations.
- O-006/O-020: resolve inherited membership descriptors and truth-test their result; accept classmethod-producing decorators with lexical defaults intact.
- O-015/O-029/O-041: capture the actual list receiver and evaluate packs before arity and keyword validation, preserving an iterator's original failure.
- S-001/V-013: preserve a slice assignment's receiver and loaded value across generator suspension; pass the original operand to reflected comparison inside a generator expression.
