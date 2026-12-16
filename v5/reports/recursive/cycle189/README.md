# MiniPy 递归改进 · 第 189 轮

[下载 SB3](../../../../MiniPy_v5.4_round226_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_189_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2034065a3afde48816262fec88ca4b607f37a8e5`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 285 | 300 |
| 运行报错 | 12 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：15 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`85d0e8e3ee3cfea29c9bdd57e31ddeed715496246f3bcb15677e14950695d876`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=90b4d215e36de17810442f3a4ab6cdf3d40ce316c7ea8b4c6acc9be77158473d MINIPY_CYCLE=189 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C189 / Round 226 repair notes

R225 baseline: 285/300 exact, 12 terminal errors and 3 output mismatches. The original programs and expected outputs were unchanged.

- N036/O039/V025: native int power can follow reflected decline; a reflected modulo generator receives the actual list; rejected augmented tuple store still performs the second index conversion and preserves the earlier mutation.
- O012/V013/V028: genuine str.format keeps explicit base formatting separate from subclass override. Bounded async-generator operation awaitables handle next/throw/close and use distinct StopAsyncIteration semantics.
- O018/V034: a saved decorated class binding beats stale constructor dispatch; true instance call slot resolution occurs after keyword expansion may rebind it.
- V019/V043: bare-name class chained assignment publishes both names, so the existing mapping matcher detects a duplicate resolved key. A failed dict comprehension keeps a completed outer walrus without assigning its unfinished dictionary.
- O026/V016/V026/O021/V040: real bare/assignment await delegates while preserving mutable return values and cleanup; an expired except target is cleared before outer cleanup; asynchronous context entry can suspend with its previously selected exit method retained.

All 15 unchanged originals and 185/185 scoped neighboring controls matched in compiled TurboWarp. Async operation and context lanes used the exact signed bare-await companion wherever required. Unchanged exploratory class-suite expression limits are separate. This is not a general event-loop implementation.

The first combined candidate passed the 300 fresh originals but failed the unchanged held-out regression C188-O-034: a lazy generator expression consumed by starred argument expansion left the returned closure's `last` at 0 instead of 7. It was not released. The revised compiler excludes only the true synthetic generator function record from the extra local-walrus scan, so its assignment still reaches the outer lexical cell. The original witness and both unchanged fresh controls matched in isolated runs; the same 100 old IDs were kept for the official rerun. The iteration lane repeated 40 paired controls and matched 11 additional focused cases. One exploratory case remains unsupported when a lazy generator must initialize an enclosing unbound local for the first time after a caught UnboundLocalError. That case also failed on the baseline and is not counted as a pass.
