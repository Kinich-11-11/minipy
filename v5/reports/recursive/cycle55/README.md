# MiniPy 递归改进 · 第 55 轮

[下载 SB3](../../../../MiniPy_v5.4_round92_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_55_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`35c5845c4d7f4303db2c2bb0d8faffe11848a012`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 4 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`a5a9da2d09f63b89377ffa67f8ed0ebe08e467b1c6538a8d1e9adfd1d788d6c8`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=deeeb2606e840cd2278f2f7aa9827bc417080f22f9c60f3e13b05648397815ef MINIPY_CYCLE=55 node build.cjs BASE.sb3 OUT.sb3 patches/generator_consumers.cjs patches/matmul_aug.cjs
```

C55-O-008: route split @= tokens through compound assignment. Use __imatmul__ first, then the existing binary/reflected @ dispatch for missing or NotImplemented. Preserve the receiver, key and RHS evaluation count and write the selected result back. Original plus 89 focused comparisons passed. Arbitrary dynamic proxies, descriptors or full MRO are not claimed.
C55-O-042/043/044: use the generator iterator for dict pair extraction, bounded fixed targets in for loops and ordinary call star expansion. Preserve item reference when delegating with yield from, respect consumer-specific iterator initialization, and use the proper argument evaluation order for a single star followed by explicit keyword values. Three original programs and 73 focused cases passed. Both isolated patches rebuilt byte-identically.
