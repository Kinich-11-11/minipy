# MiniPy 递归改进 · 第 167 轮

[下载 SB3](../../../../MiniPy_v5.4_round204_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_167_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`24c1a43da45d29ded101d8b453832746b8d353c3`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 295 | 300 |
| 运行报错 | 4 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：5 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`91ccea44ffb09adb76dc79142476f2225f4fa8b2b2e8229088fc6ca330e69166`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=5d8f4d7bb8700628d12ffa8f93fbcb86711ffe4395fab9d2d566f4eed1bb6bc4 MINIPY_CYCLE=167 node build.cjs BASE.sb3 OUT.sb3 patches/construction.cjs patches/exception.cjs patches/generators.cjs patches/hash.cjs patches/numeric.cjs
```

- N-023: preserve the j suffix when regenerating imaginary literal syntax; reflected modulo receives a complex value without changing operator dispatch.
- P-029: retain the actual object from __new__, select the subtype initializer, and reuse already evaluated positional and keyword arguments, including the positional-only/shadowing-keyword case.
- P-032: keep mutable native exception arguments by reference through explicit cause chaining and finally.
- S-003: save the real nested slice receiver across suspension without overwriting a rebound dictionary slot.
- V-030: bind a stored class-function hash alias to the instance, preserving the equality exception and unsuccessful set insertion.
