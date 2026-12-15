# MiniPy 递归改进 · 第 170 轮

[下载 SB3](../../../../MiniPy_v5.4_round207_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_170_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`476db288fb4daa2d760ccd4f9f92d54f6b206821`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 285 | 300 |
| 运行报错 | 6 | 0 |
| 输出不同 | 9 | 0 |

从未通过到逐行一致：15 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`617cde3bf20a5e8f19167c39f6fdb73ceb28020a0f459d80f2c3e4b22543767a`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=dde1e54c57530330caf3754537b86354c6dd631ead40dfb2abcd0000f11b7887 MINIPY_CYCLE=170 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/generators.cjs patches/hash.cjs patches/match.cjs patches/numeric.cjs patches/properties.cjs
```

# C170 / Round 207 repair notes

R206 baseline: 285/300 exact, 6 terminal errors and 9 output mismatches; no frozen test or independent CPython oracle was modified.

- O001, O007, O009, O011, O020: class operands use metaclass slots for reflected arithmetic, truth, and rich comparison; inherited classmethod invocation uses the selected live class receiver.
- O012/O015: prioritize the reflected divmod descriptor under subtype precedence and propagate its getter exception; support the tested bytes subtype concatenation and allow explicit base bytes.__add__.
- O002/O003/O005: preserve compiler-owned property setter arity; metaclass data descriptors take priority for external class access; missing attributes can invoke metaclass __getattr__ and retain the original default if it raises AttributeError.
- O006/O008: native dictionaries hash and compare class keys using declared metaclass slots while retaining the original key; unary type reports the recorded metaclass without changing class creation or descriptor registration.
- O010/O024: class pattern matching first checks the custom metaclass predicate when applicable; a retained bound set.clear still acts on the set captured before the guard.
- P040: scope the declared-method call scratch slot per invocation so nested context entry no longer consumes the outer binding during generator suspension.

Isolated compiled runs matched all 15 untouched originals; 153/154 focused neighboring controls matched CPython. A distinct metaclass @classmethod missing-receiver probe still fails when invoked with the original pinned class object; this is not counted as passing. This round does not establish general support for every metaclass, bytes operation or pattern.
