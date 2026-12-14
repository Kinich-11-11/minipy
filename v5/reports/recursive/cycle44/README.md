# MiniPy 递归改进 · 第 44 轮

[下载 SB3](../../../../MiniPy_v5.4_round81_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_44_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`33d5bbeb0a32a03c02d1c796e5504b2a17d09913`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`e83e7e15a33b0911d6f2cb731c324da86885d48b0f940905b1130c38bbe1a52e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=d626c78d39aac1953df50f0c0e2bb5db98e3353e9f13c8de2c55502690d7ba78 MINIPY_CYCLE=44 node build.cjs BASE.sb3 OUT.sb3 patches/transpose_fixed.cjs
```

### Nested container membership (C44-V-033)

The transpose itself was correct; membership rejected a separately constructed nested list despite matching contents. The targeted membership path now falls back to the existing content comparator for list/list and dict/dict candidates, preserving ordinary matching. The unchanged original now prints `1 [0, 2, 3]`. The isolated repair passed 45 of 46 focused controls (22 before) with no newly failing controls. The remaining bool/numeric equivalence difference in `[True] in [[1]]` was already present and was not changed.
