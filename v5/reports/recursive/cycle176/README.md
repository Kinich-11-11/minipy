# MiniPy 递归改进 · 第 176 轮

[下载 SB3](../../../../MiniPy_v5.4_round213_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_176_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2c35c21239bc387c6528ac0c2c63700d4726a0c0`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 5 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`8e45938276879aac64b2d8fcdb499fa37a314ceae8cd6f6e5c538700dd6c9f01`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=629d7cfea437d056c4635319f1c54a1b09ecdda5bb47673f52a3b0d2fdf48762 MINIPY_CYCLE=176 node build.cjs BASE.sb3 OUT.sb3 patches/descriptors.cjs patches/numeric.cjs patches/selectors.cjs patches/sequences.cjs patches/writeback.cjs
```

# C176 / Round 213 repair notes

R212 baseline: 293/300 exact, 5 terminal errors and 2 output mismatches. No frozen program or independent expected output changed.

- N033/O001: an augmented list subscription retains its original key object and coerces it again after RHS evaluation; native indexing uses the actual int-subtype payload while direct __index__ still follows the override.
- O002: explicit float.__abs__ uses the original native payload; ordinary abs still uses the subtype's special method.
- O004: explicit list.count uses sequence equality and truth-testing, not string counting or a comparison result's __call__.
- O005/O009: explicit native tuple addition preserves element references without reflected dispatch, and explicit list.__imul__ mutates/returns the actual receiver while ordinary *= remains polymorphic.
- O007: explicit bytes.decode binds the chosen bytes payload before a later rebind, without changing ordinary subtype method calls. Bounded codec support here covers UTF-8/ASCII/Latin-1 and strict/ignore/replace, not every codec or error handler.

Isolated compiled runs matched all seven unchanged originals and 129/130 paired controls. The sole remaining paired mismatch is an unchanged tuple augmented assignment rejection that skips a second index coercion; the list fix does not claim to cover it.
