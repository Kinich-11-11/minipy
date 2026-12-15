# MiniPy 递归改进 · 第 165 轮

[下载 SB3](../../../../MiniPy_v5.4_round202_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_165_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`f04641c7c2acced361b5d49051fde6d1a16bfaed`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 289 | 300 |
| 运行报错 | 8 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：11 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`769e60dd7df884e0f791f46e4c8c3376abef7dd30dc9d3c90831d74a77fc4f0e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=08650cc1a2074f66599bf1885c9c924f868a551f1febb6a038a0ac6df3df7552 MINIPY_CYCLE=165 node build.cjs BASE.sb3 OUT.sb3 patches/aliases.cjs patches/calls.cjs patches/containers.cjs patches/kwargs.cjs patches/properties.cjs
```

- O-004: a captured dict.update reads an arbitrary keyword mapping in order; getter rebinding cannot change its receiver. Direct method syntax uses a separate unchanged path.
- O-012/O-046: preserve mutable element identity across temporary property mappings, native list cursors and shallow list copies, without sharing the replacement slot.
- O-034/O-035/O-042/O-049: raw native descriptors bind their actual receiver, bypass subtype overrides when explicitly selected, and preserve index conversion order and mutable values.
- O-036/P-033: super str.index captures the original receiver and instance length honors the current MRO slot after rebinding to native list.__len__.
- O-037/O-038: inherited set intersection uses canonical set backing and explicit list equality bypasses subtype overrides while ordinary equality still dispatches them.
