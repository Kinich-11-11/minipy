# MiniPy 递归改进 · 第 41 轮

[下载 SB3](../../../../MiniPy_v5.4_round78_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_41_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`834eadb49270fb4a2dac9c977aef6ee23bc4393c`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 298 | 300 |
| 运行报错 | 2 | 0 |

从未通过到逐行一致：2 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`190ce6bb5c2693d4138784e532ba4d4553b60c306dfbc0c502dc5d945c28184d`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=3c8c174db6eb275976d4ae7d15948f75e2de101d5567343e819b3ac461e3ccea MINIPY_CYCLE=41 node build.cjs BASE.sb3 OUT.sb3 patches/aug_property.cjs patches/unpack_cursor.cjs
```

### Fixed-width iterator unpacking (C41-O-035)

The fixed-width assignment path used eager materialization and exhausted the iterator before testing arity; some paths could also assign targets before raising. Route eligible live cursors to the existing bounded unpacker: inspect at most N+1 elements and validate arity before stores at the current target level. The unchanged original now resumes at the fourth value and matches the CPython read log exactly.

Independent patch checks: unchanged original passes; 59/62 focused controls pass, with no new regressions relative to Round77. Three remaining diagnostic discrepancies also occur without unpacking: a later argument to `print` mutates a list whose earlier argument was already snapshotted by MiniPy. This issue is outside the unpacking patch and not included in the official 300+100 counts.

### Computed receiver for augmented attributes (C41-O-008)

The generic path evaluated the receiver to read a property and again to write it back. Capture the computed object once before its descriptor getter, evaluate the RHS and in-place operation in order, and route the write through the descriptor only after successful evaluation. Ordinary direct attributes and subscript targets are not rerouted. The unchanged original now prints `3 [12, 10] [4]`. An isolated deterministic build passed the original and all 46 focused additional controls (17/47 before, 47/47 after).
