# MiniPy 递归改进 · 第 81 轮

[下载 SB3](../../../../MiniPy_v5.4_round118_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_81_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`f617ca1ea42e81f6f0c322091bbb6d557c91905f`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 297 | 300 |
| 运行报错 | 3 | 0 |

从未通过到逐行一致：3 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`92da97dbc23ec1fb306ad5466c5c9c73be9365586c7e3996a1ad05a890393ce9`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=fdef2c80aa389c6e95288ca6c5e296ef468f420c8095b1e56a2344787104fca9 MINIPY_CYCLE=81 node build.cjs BASE.sb3 OUT.sb3 patches/list-index-bounds.cjs patches/saved-string-join.cjs patches/zip-update-prefix.cjs
```

# 第 81 轮修复说明

- C81-O-006：保存的 `str.join` 方法可调用，复用直接调用的迭代和拼接逻辑。专项 143/143；直接调用传入非迭代数字时的既有报错文案差异未改。
- C81-O-020：单参数 `dict.update(zip(...))` 按项校验并写入，迭代器抛异常时保留已写入的前缀，并继续传播原异常。专项 81/164 → 164/164。
- C81-O-033：`list.index` 从左到右求值，按顺序各转换一次起止 `__index__` 参数。专项 39/164 → 164/164。

三个原例及预期未改，重复隔离构建各自字节一致，专项无新增回归。
