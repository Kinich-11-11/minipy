# MiniPy 递归改进 · 第 56 轮

[下载 SB3](../../../../MiniPy_v5.4_round93_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_56_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`89f56966d54fcab8a438282bcd43f92adb1cadd9`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 7 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`63dd34e5a618faee4dac1dc557f445e85cf60dd6e3f011df587ceb1aad81c5fe`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=a5a9da2d09f63b89377ffa67f8ed0ebe08e467b1c6538a8d1e9adfd1d788d6c8 MINIPY_CYCLE=56 node build.cjs BASE.sb3 OUT.sb3 patches/list_iadd.cjs patches/set_subclass.cjs patches/subscript_truediv.cjs
```

C56-O-002: list subclasses inherit the in-place concatenation slot; += extends the original list without selecting the subclass's overload of +. Original and 59/60 focused controls matched. Existing global augmented assignment discrepancy remains.
C56-O-021..025: register a native set base for subclasses on demand and give each instance independent backing storage. Inherited |= operates in place without calling the subclass's overloaded |, and set update consumes items in order, preserving the prefix before an exception. Five originals and 81/82 focused controls matched. Existing chained output of two independent temporary native set comparisons can still disagree.
C56-O-042: route object /= through the existing augmented-assignment machinery, preserving target/key/RHS evaluation and writeback; try __itruediv__ before normal/reflected division. Original and all 92 focused controls matched. Ordinary division and float formatting were not changed.
All isolated rebuilds were byte-identical.
