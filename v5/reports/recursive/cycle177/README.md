# MiniPy 递归改进 · 第 177 轮

[下载 SB3](../../../../MiniPy_v5.4_round214_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_177_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`7d568b6a5589bc6e7937d7e9802ba99c5f758614`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 294 | 300 |
| 运行报错 | 5 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：6 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`14634ca2f40f262188cd2b37b470c5a8e6143c5b0a3b1f9f555b8327724b0fe9`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=8e45938276879aac64b2d8fcdb499fa37a314ceae8cd6f6e5c538700dd6c9f01 MINIPY_CYCLE=177 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/iteration.cjs patches/numeric.cjs patches/writeback.cjs
```

# C177 / Round 214 repair notes

R213 baseline: 294/300 exact, 5 terminal errors and 1 output mismatch. No frozen sources or expected output were edited.

- O003: set.difference_update retains the original receiver while consuming the argument and preserves completed removals when a later item raises.
- O013: class-valued unpack opens the actual metaclass's indexed sequence fallback when __iter__ is absent. Already yielded bound methods retain their original receiver.
- O025/O027/O030: explicit native int comparison bypasses subtype reflection and compares signed magnitudes without division; unary minus and bin resolve the actual descriptor, preserving chosen callback and index side effects.
- O035: lazy map resolves the callable instance's special method on each pull; a separately saved bound method still acts on the old list.

All 6 originals and 119 paired controls matched CPython in isolated compiled runs. An early candidate-only hang in a zero comparison was fixed before signing and was not a frozen baseline failure.
