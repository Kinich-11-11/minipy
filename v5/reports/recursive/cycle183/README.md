# MiniPy 递归改进 · 第 183 轮

[下载 SB3](../../../../MiniPy_v5.4_round220_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_183_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`d79ee648d1bd43b08d6ec48844b050d1dacf9339`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 285 | 300 |
| 运行报错 | 13 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：15 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`bc79a8fd2a6f1f1a3424ab0d972c2695602d37c3a7bc8ad9fcf9f7d5f4bfc063`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=11c5ed316528a9b6d058346ba03955ed24bd139d597b2d48c0811a2a959d9005 MINIPY_CYCLE=183 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/numeric.cjs
```

# C183 / Round 220 repair notes

R219 baseline: 285/300 exact, 13 terminal errors and two output mismatches. The full immutable manifest was established after correcting S-lane filename slugs, without changing source bytes, metadata or expected output.

- G025/G044/O041/S037: retain actual set operands for reflected callbacks; cache effective dictionary key hashes at insertion and avoid rehashing on popitem. Equal-key update keeps the original key, and a failure during native update retains prior successfully committed pairs.
- G029/S046: deleting a function attribute affects later deferred lookups, and type.__new__ calls descriptor naming against the actual final namespace even in a nested use of the same metaclass.
- N021/O025: mixed reflected comparison retains exact integer/float ordering; sorted keeps argument evaluation order and respects a user-defined same-name function.
- G035/G042/S024: native iterator capture preserves old list references, explicitly selected set storage, and the original cursor in a saved __next__.__self__.
- N008/S021/S036: correctly distinguish post-send ordinary subscript target evaluation from captured augmented target evaluation, and preserve delegated @= iterator input.
- S012: staticmethod can retain a genuinely bound native callable without injecting a new argument. A previously saved classmethod still binds the original class.

All 15 untouched originals and 173/173 isolated paired CPython controls matched in compiled TurboWarp.
