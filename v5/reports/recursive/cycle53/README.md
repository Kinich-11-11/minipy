# MiniPy 递归改进 · 第 53 轮

[下载 SB3](../../../../MiniPy_v5.4_round90_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_53_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`b2c3d0573399e3ca99b7f79f2695582489655781`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`f353b8665623166df2b00576ba6ce63b9fc96ca4c6d4cc2df1aa9a87193d1a8d`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=5f703704be2ea8e9de8d4ea7691228cc0f2d68b2df3903b34aa99339d4675858 MINIPY_CYCLE=53 node build.cjs BASE.sb3 OUT.sb3 patches/subscript_mod_floor.cjs
```

C53-O-043: subscript %= and //= now capture the receiver and key, evaluate the RHS once, prefer __imod__/__ifloordiv__, and fall back through binary/reflected methods when absent or NotImplemented. Write back the returned value only to the original slot. The original printed 11 5 71 and the isolated deterministic rebuilds were byte-identical. Focused controls 86/88 passed without regression. Arbitrary function-returned containers for which the interpreter loses reference identity were not changed; two such controls fail on both builds.
