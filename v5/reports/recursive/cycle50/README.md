# MiniPy 递归改进 · 第 50 轮

[下载 SB3](../../../../MiniPy_v5.4_round87_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_50_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`8a78952d86ce814d394859af160a3563aecd36d6`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`512e682d45ac53b051cdd538678bb80b74959df1c41587dc78eeb85909654ccc`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=71f29ea4e5a21f562b4f5d8a6facdf5013b4115097c8521c5f1112eb167b664c MINIPY_CYCLE=50 node build.cjs BASE.sb3 OUT.sb3 patches/delitem_targets.cjs
```

C50-O-024: the old deep delete scanner mistook the first target and the separating comma for part of the final target's receiver. Top-level comma-separated targets involving a subscript or attribute now retain independent spans, execute left to right, and stop on error. The original and 55 focused controls matched CPython, including aliasing, mixed target kinds, slices, nested deletes and failure order. Repeated builds were byte-identical. Recursive parenthesized unpack targets, broader syntax validation, arbitrary extended keys and full custom-container protocol support were not changed.
