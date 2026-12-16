# MiniPy 递归改进 · 第 199 轮

[下载 SB3](../../../../MiniPy_v5.4_round236_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_199_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`d1550efff07c009cba5b3e6428fc568bdedaeab9`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 6 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`a7103a5347c4061941d4f77679b175e481fa7307da25a4f6129b906790343e87`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=2935a568423883b9e3b93d0ad287c4a04503f1c64eac78f88fc79ac374088c08 MINIPY_CYCLE=199 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/unwind.cjs
```

# C199 / Round 236 repair notes

R235 baseline: 293/300 exact, 6 terminal errors and 1 output mismatch. These counts were reproduced after recovery with the same pinned base and the same frozen 300-case manifest. No incomplete originals.

- G004: reflected set subtraction receives the current actual left set, not a previous loop value, so recursive search reaches the feasible covers without changing its mixed-OR matching syntax.
- O003: validate custom mapping cursor length hints before consuming keys or invoking the target; completed earlier keyword argument effects remain.
- O005/V016: augmented subscript assignment holds the original receiver and key across delegated suspension, then performs the write conversion. An ordinary awaited assignment evaluates a computed attribute target only on successful resume; thrown exceptions still execute finally without invoking the setter.
- O022/V045: bounded manually driven async-for can suspend while awaiting a next item; close invokes the active async context with GeneratorExit. Recognize a one-line async def suite, retaining existing awaited receiver exception suppression.
- V002: a resumed boolean assignment uses true short-circuit evaluation before looking up the current attribute receiver and invoking one setter.

Recovery provenance: the workspace reverted before publication. All 300 originals and the complete manifest were restored byte-for-byte; four exact patch files were recovered by original digest. The generator patch was independently reconstructed from the same pinned baseline and rerun, rather than represented as the lost original patch. All official runtime checks were rerun; prior interrupted local logs are not used as evidence.
