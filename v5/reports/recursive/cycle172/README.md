# MiniPy 递归改进 · 第 172 轮

[下载 SB3](../../../../MiniPy_v5.4_round209_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_172_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`4ee1155241f980684774eed1716194459b28e3cf`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 6 | 0 |
| 预算内未完成 | 1 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`84f3dd5abbea7705521c8cb65979d2bdb699e178e5146192ae78f7684ef32c9f`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=a1f97ed7a1a5e3e3a69fc3be09ccd7dca4e1a50da9f56891a573fa81383399b6 MINIPY_CYCLE=172 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/descriptors.cjs patches/generators.cjs patches/iteration.cjs patches/metaiter.cjs patches/unwind.cjs
```

# C172 / Round 209 repair notes

R208 baseline: 293/300 exact, 6 terminal errors and one incomplete on both prescribed runs (O018, no terminal result). No frozen program or expected output changed.

- O018: resolve a genuine iterator length-hint descriptor before the first pull; distinguish errors raised during descriptor binding from errors raised by the returned callable, and validate signed native length limits. The untouched incomplete program now finishes with exact output.
- O023/O027: retrieve the original property from the class namespace snapshot, and bind genuine str.__getitem__ to the original instance without taking the override route.
- O042: class-valued iteration opens the actual metaclass iterator and passes yielded callback and reference values through ordinary, grouped, and starred consumers.
- P015: save the outer with binding target before manager-expression evaluation can run nested with entries, so the resulting closure reaches the right name.
- S001: forward class header keywords through cooperative __init_subclass__ resolution and keep actual subclass identity.
- S008: support complete parenthesized yield RHS assignment to a simple name using existing send/delegation mechanics; preserve sent callback and live nonlocal identity.

Isolated runs matched 7/7 unchanged originals and 162/163 neighboring pairs. Existing unsupported globals() and a separate bare class-body expression discrepancy are not counted as passing. These changes are not general support for all metaclass, descriptor, or yield-expression forms.
