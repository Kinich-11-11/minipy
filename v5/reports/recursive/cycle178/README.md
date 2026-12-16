# MiniPy 递归改进 · 第 178 轮

[下载 SB3](../../../../MiniPy_v5.4_round215_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_178_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`d6b8068dca070b237e7e02cced940ae3ef98984f`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 6 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`2bf86c86fefdb2ba2196824137a96c9f6eb641dc168b9a488d0f26b9407dd96e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=14634ca2f40f262188cd2b37b470c5a8e6143c5b0a3b1f9f555b8327724b0fe9 MINIPY_CYCLE=178 node build.cjs BASE.sb3 OUT.sb3 patches/bytearray.cjs patches/descriptors.cjs patches/format.cjs patches/generators.cjs patches/hash.cjs patches/sequences.cjs
```

# C178 / Round 215 repair notes

R214 baseline: 293/300 exact, 6 terminal and 1 output mismatch; frozen originals and oracles unchanged.

- O012/O042: explicit native set.add binds the original set even when hashing rebinds its owner; a class defining its own equality but no hash gets an explicit disabled hash before mapping mutation.
- O014: scoped native bytearray construction, subtype backing, and explicit extend; iterate and coerce indexed values before committing staged bytes. This does not provide the full bytearray API.
- O016/O017: explicit tuple repeat keeps real element references and bypasses reflected overrides; explicit int formatting uses the native payload without altering ordinary subtype f-string behavior.
- O022: an explicitly bound property on a base metaclass uses the selected getter and actual class receiver, while normal access still resolves the child metaclass override.
- S006: suspended compound property writes retain the actual old receiver; a later read sees the new dictionary slot.

All seven untouched originals and 156/156 paired nearby controls matched in isolated compiled TurboWarp runs, with two additional tuple diagnostics separate from official counts.
