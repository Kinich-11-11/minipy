# MiniPy 递归改进 · 第 197 轮

[下载 SB3](../../../../MiniPy_v5.4_round234_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_197_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`44b0be2195198b9524162ac318aa1d194b68cb88`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 294 | 300 |
| 运行报错 | 4 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：6 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`6c6905d4fd075cfb82d84355e53e6ffd570b6d5c324264b00ca0ad23b0487a8c`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=f0eca46c098221b4931d27e8ed76bc63e39202394b8dc6b0773c6cab394dd958 MINIPY_CYCLE=197 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C197 / Round 234 repair notes

R233 baseline: 294/300 exact, 4 terminal errors and 2 output mismatches. No incomplete originals. The original sources and CPython expectations stayed frozen.

- O022: a reflected divmod call receives the actual native dictionary. Its returned view continues to follow the dictionary; its separately materialized list retains the original member references without seeing further insertions.
- O023: when in-place add declines, a property's setter receives the actual mutable object returned by reflected addition, not a serialized copy. Existing right-hand-side, getter and exception ordering remains intact.
- V002: data descriptor precedence reflects the actual descriptor type's current set/delete slots, including when a prior setter changes those slots within the same unpack. Removing the data slot again reveals the original instance value when appropriate.
- V010: retain the actual attribute receiver and old value across an await in augmented assignment. Injected errors skip writeback while the existing finally still runs.
- V030: bounded manually driven async-generator asend sends the value through the established continuation, preserving normal setter/error behavior and typed StopAsyncIteration. This is not a general async scheduler.
- V050: for the verified single-field return f-string with one nested await in its spec, capture the actual field object first, then apply the conversion after the spec resumes. Throw and close clear pending state.

All six unchanged originals passed in isolated compiled TurboWarp verification. The previously existing case-sensitive Await parser diagnostic stayed separate. A host-only heap interruption was rerun on the same source and archive before counting the result.
