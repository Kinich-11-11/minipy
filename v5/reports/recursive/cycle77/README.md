# MiniPy 递归改进 · 第 77 轮

[下载 SB3](../../../../MiniPy_v5.4_round114_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_77_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`eebd9754a2de549a3f37bd3e67a74a8dc060b5a5`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 295 | 300 |
| 运行报错 | 5 | 0 |

从未通过到逐行一致：5 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`f48273184bd63c86f90c5e8db72f11970876fe484e228c3d69a909931b57c939`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=ec1866c8b93755776aba80f4b40f96c578dc53a758156e0023af729d388cf95c MINIPY_CYCLE=77 node build.cjs BASE.sb3 OUT.sb3 patches/items-isdisjoint.cjs patches/reverse-items-live.cjs patches/set-subclass-mutations.cjs
```

# 第 77 轮修复说明

- C77-O-012：字典视图的反向迭代保存映射引用，读取尚未访问位置时取当前值，并检测长度变化。专项 69/133 → 131/133；直接 `reversed(d)` 和反向值视图转列表后的可变引用是既有偏差。
- C77-O-031/032/033：补齐 set 子类继承的原地集合操作，以原生 backing 集合写回保留子类身份，并处理普通可迭代对象。专项 19/144 → 143/144，既有的 `Set` 类名冲突未改动。
- C77-O-048：为 `dict_items` 和 `dict_keys` 增加 `isdisjoint`，检查实时视图、命中即停；`dict_values` 仍不支持。专项 14/154 → 154/154。

五个原例及预期不变，各补丁均独立重复构建、字节一致，专项无新增回归。
