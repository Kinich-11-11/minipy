# MiniPy 递归改进 · 第 26 轮

[下载 SB3](../../../../MiniPy_v5.4_round63_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_26_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`d20510341c06a52bdab5a1a24e3142a3bae8aec1`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`a72a71fd50231da2f19431c514eee1a9c5f400d7461892b20c30ee4b5f691c07`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=fb4a4be9350b3091b65ddf9966eb8b8032578c89f207341db169f8fa5c4d3acb MINIPY_CYCLE=26 node build.cjs BASE.sb3 OUT.sb3 patches/o007_extrema_iter.cjs
```

- O007：单实参 `min()`、`max()` 可按项读取生成器和自定义可迭代对象，优先使用 `__iter__`，缺失时才回退至 `__getitem__`。流式选择会保留获选的具名列表或集合对象。原例和 29 条专项对照通过；未覆盖任意复杂表达式或所有自定义比较。
