# MiniPy 递归改进 · 第 191 轮

[下载 SB3](../../../../MiniPy_v5.4_round228_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_191_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`67ece61f84abf6a8cc0afc5852048ca16dca08f5`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 291 | 300 |
| 运行报错 | 7 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：9 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`1cee26fe7121a91abf02518c4cc21524237262407cfb1e8711c7c61ded19cd7e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=95d7a163508173ff3e0c56adb26510e533b4600712a1e6bf7e704d29ea804e36 MINIPY_CYCLE=191 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C191 / Round 228 repair notes

R227 baseline: 291/300 exact, 7 terminal errors and 2 output mismatches. No incomplete originals. The original programs and CPython expectations stayed frozen.

- G038/V043: ordinary attribute assignment after yield resolves the target only on resumption, and the resumed value in a boolean expression uses normal truth and short-circuit handling.
- O043/O048: bounded typed tuple keys retain insertion hashes yet recompute live component hashes for lookup; saved dictionary methods keep the correct write path. Enumerate forwards the actual yielded mutable handle through the unpacked row.
- O017/V035: explicit and cooperative bytearray extension use the correct native backing. Special index lookup binds the class descriptor and ignores the instance shadow.
- S042: an indexed bound method call in finally now uses the existing yielded-argument resume path. The previously selected return object and bound receiver survive a rebinding during the pause.
- V025: the bounded async dictionary return evaluates and saves the prefix before awaiting the unpacked mapping, then merges and returns through the existing finally path, retaining references.
- V029: computed attribute receivers now enter the existing augmented-yield capture path, preserving receiver and earlier in-place mutations even when the setter raises.

All nine unchanged originals matched in separate compiled TurboWarp verification. Existing exploratory differences in bare yielded-set identity, a variable name parsed as an import keyword, and an ungrouped yield operand in a compound attribute target are separate and were not counted as passing.
