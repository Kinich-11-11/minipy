# MiniPy 递归改进 · 第 194 轮

[下载 SB3](../../../../MiniPy_v5.4_round231_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_194_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`481d2aa0f1dcebcbc27346d4556e82fb89755b05`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 288 | 300 |
| 运行报错 | 9 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：12 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`4e875a07b0799f95e11710badb5aeb0653c9fd046287a2a2d5a9a7f162ba0fd0`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=8f05734bdbcaf3cd3a0ac620eddab387313059c8b12e0dddd060538e479d9978 MINIPY_CYCLE=194 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C194 / Round 231 repair notes

R230 baseline: 288/300 exact, 9 terminal errors and 3 output mismatches. No incomplete originals. Frozen source and CPython expectations stayed unchanged.

- P047/V042: read a live list after an index conversion can mutate it, using its current length for a negative index; snapshot dictionary keys for subtraction before consuming the right iterable, without clobbering the source dictionary or live view.
- O024/O030/O037: saved list.copy retains live list backing even if its original slot is deleted. list.index reloads the current length and element after each comparison. Small homogeneous object-key sorts respect the verified descending-run comparison order, including dynamic method rebinding (up to 32 keys; not full Timsort).
- O006/O029/V034: a property alias binds to the actual receiver, including when an inherited allocator returns that bound method. Cooperative tuple allocation initializes the selected native backing with retained element references. A return-time computed method keeps the originally selected binding across await and clears it on interruption.
- V045: a saved inherited class method retains the actual subclass through an implicit metaclass namespace and local class name; an unrelated pre-existing direct metatype-property call limitation remains.
- V029/V043: bytes unpack supports mixed targets and preserves completed stores before descriptor failure. A computed callable with a yielded keyword value skips invocation on throw or close.
- P045: explicit str formatting of a single exception message invokes the actual message object's conversion; internal exception creation and traceback formatting do not trigger it. Older custom repr discrepancies were excluded from passing evidence.

All 12 unchanged originals matched in isolated compiled TurboWarp runs. Main gate 300 new and exactly 100 sampled old, with independent scoped controls separate.
