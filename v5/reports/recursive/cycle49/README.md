# MiniPy 递归改进 · 第 49 轮

[下载 SB3](../../../../MiniPy_v5.4_round86_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_49_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`16dd176797bf40723286443397a95d72bf349e84`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`71f29ea4e5a21f562b4f5d8a6facdf5013b4115097c8521c5f1112eb167b664c`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=dca100abcccd1f691a97e87a5d50fc27e8badb7392ad6a8bbe19bce697e530f2 MINIPY_CYCLE=49 node build.cjs BASE.sb3 OUT.sb3 patches/computed_bitwise.cjs
```

C49-O-010: recognize split bitwise augmented operators (|=, &=, ^=, <<=, >>=) at the computed attribute suffix. Keep the original token stream stable across receiver callbacks and pass original RHS bounds to the existing single-evaluation read/write path. The unchanged original now prints `['team', 'flag'] 5` exactly. Isolated rebuilds are byte-identical. Independent checks: 39/40 passed, no regressions; the existing computed subscript form `get()[0] |= 2` still raises the same SyntaxError and is outside this repair.
