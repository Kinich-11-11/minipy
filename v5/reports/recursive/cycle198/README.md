# MiniPy 递归改进 · 第 198 轮

[下载 SB3](../../../../MiniPy_v5.4_round235_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_198_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`9e7858ab8b45d2b9a8063fd574e1296bd1a6ae26`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 291 | 300 |
| 运行报错 | 7 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：9 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`2935a568423883b9e3b93d0ad287c4a04503f1c64eac78f88fc79ac374088c08`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=6c6905d4fd075cfb82d84355e53e6ffd570b6d5c324264b00ca0ad23b0487a8c MINIPY_CYCLE=198 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C198 / Round 235 repair notes

R234 baseline: 291/300 exact, 7 terminal errors and 2 output mismatches. No incomplete originals. The original sources and CPython expectations stayed frozen.

- G050/O027: a saved native dictionary setter retains the actual new child container, so local graph changes can be rolled back through that child. Custom mapping keys go through iterator construction and length checking in the verified order; a negative hint fails before any next or store.
- O016: supported reordering of the same compatible direct bases recalculates affected C3 orders transactionally. Already saved methods keep their old binding; a retained super proxy uses the current order for a new lookup.
- O022/O031: native bytearray insert resolves the position before the byte, preserving completed callback side effects but not inserting an invalid value. Generic reversed sequence length uses the actual selected length/index protocol, with validated bounds.
- O028/O032: fully validate dynamic format specs, delivering actual ValueError to an enclosing context. A short-circuit result retains the selected mutable object through a later computed method call.
- V018: recompute the residual subgroup through the original exception group's derive after an except-star handler, retaining the actual exception leaves and mutable arguments.
- V033: evaluate a computed property/subscript assignment target only after a normal yield resumes with a value. An injected exception or close never invokes its factory/getter or performs a store.

All nine frozen originals passed isolated compiled TurboWarp checks. Old adjacent limitations were tested against the same pinned baseline and not counted as fixed.
