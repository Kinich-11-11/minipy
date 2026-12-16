# MiniPy 递归改进 · 第 179 轮

[下载 SB3](../../../../MiniPy_v5.4_round216_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_179_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`1977ede4db9853088b5ee7a566e73eabbb1882b7`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 289 | 300 |
| 运行报错 | 10 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：11 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`7c7c0bbf7b40df464165cd2d69aba3aea5bf87113892ce8d94dc0005dd8107ea`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=2bf86c86fefdb2ba2196824137a96c9f6eb641dc168b9a488d0f26b9407dd96e MINIPY_CYCLE=179 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/iteration.cjs patches/match.cjs patches/native.cjs patches/numeric.cjs
```

# C179 / Round 216 repair notes

R215 baseline: 289/300 exact, 10 terminal errors and one output mismatch. Frozen source and expected output unchanged.

- G013/G039: distinguish the legal lone starred tuple assignment target from a bare starred target; match comma-separated subjects once in order and parse comma-separated cases as sequence patterns with genuine class captures and guards.
- G029/O007/O047: preserve integer subtype rich comparison fallback inside tuple sort; explicit float-to-int truncates genuine float backing; modular pow uses actual integer payloads without changing ordinary reflected power.
- G040/O009: explicit set difference reads native backing where CPython does, and explicit dict.values returns the genuine live view of the dict subtype.
- O005/O006/O008/O036: explicit base str.encode, list.__reversed__, bytes.__getitem__, and list.append binding use the actual receiver or error; existing subtype overrides and alias semantics are retained.

All 11 untouched originals and 164/164 in-scope paired controls matched CPython in isolated compiled runs. A separate broader explicit list.__setitem__ probe still reproduces a pre-existing unsupported entry point, not counted as passing.
