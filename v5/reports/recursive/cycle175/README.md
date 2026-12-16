# MiniPy 递归改进 · 第 175 轮

[下载 SB3](../../../../MiniPy_v5.4_round212_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_175_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`c09b4d805a053825824f007f8137c3b08bf0789c`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 294 | 300 |
| 运行报错 | 3 | 0 |
| 输出不同 | 2 | 0 |
| 预算内未完成 | 1 | 0 |

从未通过到逐行一致：6 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`629d7cfea437d056c4635319f1c54a1b09ecdda5bb47673f52a3b0d2fdf48762`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=cd67e5fb7c16850caef18d4bab3a959eb7a76865f01ef515cc8a1ed1cc805035 MINIPY_CYCLE=175 node build.cjs BASE.sb3 OUT.sb3 patches/descriptors.cjs patches/iteration.cjs patches/numeric.cjs patches/writeback.cjs
```

# C175 / Round 212 repair notes

R211 baseline: 294/300 exact, 3 terminal errors, 2 output mismatches, and O048 incomplete on both timed runs. Frozen source and CPython oracles were not changed.

- O019/O020: retain an original property descriptor from the live class view across replacement and support calling the result of explicit binding. A wrong receiver for genuine list.pop raises TypeError after the default expression was evaluated.
- O034: retain the native list.insert receiver while the index callback rebinds an attribute; the original list receives the insertion.
- O035/O037: complex consults the actual __complex__ descriptor and invokes the resulting hook. Explicit int.__mul__ bypasses the subclass override without changing ordinary multiplication/reflection.
- O048: open the RHS iterator and consult the actual materialized cursor's length hint before pulling values; an error leaves the target unchanged, and successful assignment commits to the captured original receiver.

Isolated compiled runs matched all six untouched originals and all 103 paired controls. O048 finished with its original source and exact output after both timed baseline runs did not finish.
