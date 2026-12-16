# MiniPy 递归改进 · 第 188 轮

[下载 SB3](../../../../MiniPy_v5.4_round225_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_188_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`c3b8e2b444f0721114ddf02e4cca97800581c8aa`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 287 | 300 |
| 运行报错 | 13 | 0 |

从未通过到逐行一致：13 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`90b4d215e36de17810442f3a4ab6cdf3d40ce316c7ea8b4c6acc9be77158473d`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=3f3ac06606fe0bfde78f29baa72a191f289455d09c30c1eddad0c4d6133eac87 MINIPY_CYCLE=188 node build.cjs BASE.sb3 OUT.sb3 patches/asynciter.cjs patches/calls.cjs patches/generators.cjs patches/numeric.cjs patches/unwind.cjs
```

# C188 / Round 225 repair notes

R224 baseline: 287/300 exact and 13 terminal errors. No frozen programs or expected output changed.

- N044/O030: pure integer subtype fallback keeps the native modulo behavior after reflection declines. List lexicographic comparison first tests equality and truth, then compares the current elements, including mutations made in callbacks.
- O039/S002/S039: suspended property augmentation retains the old target; mixed starred and indexed unpack consumes the RHS before writes; a yielding finally call keeps the pending return object.
- V039: anonymous keyword-only parameters reject excess positional arguments after evaluating the descriptor and starred source in order.
- O047/V026/V027/V028: manually driven coroutine __await__ facade and typed bounded awaited call keep captured receiver, send/throw, error and cleanup behavior.
- O024/V041/V042: immediate async iteration supports statement and else, bounded async generators and async comprehensions without a scheduler. Async iteration was independently verified with the actual signed unwind companion.

All 13 unchanged originals and 145/146 nearby paired controls were exact in isolated compiled runs. The remaining older evaluation-order mismatch uses a keyword textually before a star; a standalone named-function control reproduces it. No full asynchronous runtime/event-loop claim.
