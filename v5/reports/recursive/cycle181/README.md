# MiniPy 递归改进 · 第 181 轮

[下载 SB3](../../../../MiniPy_v5.4_round218_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_181_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`167aea1fd278c2ac6437146093eb1f8787b915aa`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 4 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`24dbfacd2c7e3e116c37a529184340787c16c6489aa40173b0e4cd94b8e95aee`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=5fd8faa1c13ada73186d6a1ebfda9b29f88b25072dcd008384b57e1029a1aa80 MINIPY_CYCLE=181 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/descriptors.cjs patches/generators.cjs patches/iteration.cjs patches/unwind.cjs
```

# C181 / Round 218 repair notes

R217 baseline: 293/300 exact, four terminal errors and three output mismatches. Frozen source and oracle unchanged.

- G005/G022: explicit list.__iter__ walks real list subtype storage while ordinary iter keeps the override. Native divmod accepts starred arguments through actual evaluated values and preserves reflected dispatch and name rebinding.
- O003: native pop on a live instance dictionary also removes the exact mirrored attribute. Previously saved methods keep their receiver; a new property lookup can fall through to the backup.
- O015/O017: dictionary construction hashes real objects nested in pair input before checking callback results; native list slice reads original live backing after boundary callbacks.
- S005/V028: suspension captures property receiver and getter once; close runs cleanup without committing a setter. A fresh temporary for-loop generator released by failed nested target unpack runs its finally before the handler, without prematurely closing retained generators.

Isolated compiled runs matched all seven originals and 155/157 scoped paired controls. The remaining two are unchanged scalar nested-unpack exception type and starred pseudo-builtin string error; a separate class-base alias limitation was also retained outside the passing count.
