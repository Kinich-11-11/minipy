# MiniPy 递归改进 · 第 80 轮

[下载 SB3](../../../../MiniPy_v5.4_round117_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_80_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`deb87b55e58862ae5f4b86b4c2ee950ed23caf4e`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 292 | 300 |
| 运行报错 | 8 | 0 |

从未通过到逐行一致：8 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`fdef2c80aa389c6e95288ca6c5e296ef468f420c8095b1e56a2344787104fca9`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=0c787f8b9599e2fba0028e151343ea3db9e8fbfe1120bebb266704e3987d730b MINIPY_CYCLE=80 node build.cjs BASE.sb3 OUT.sb3 patches/function-attr-map.cjs patches/range-slice-values.cjs
```

# 第 80 轮修复说明

- C80-O-006/O-007/O-009：从 `range` 切片时保留标准化起止值及步长，包括空区间、负步长和显式 `slice`。仅涵盖现有可物化范围与精确整数运算。专项 30/194 → 194/194。
- C80-O-031～035：普通命名函数的字典和列表属性在下标赋值时先获取实际容器引用，再求键并提交，不再走仅支持实例的属性写回分支；保留显式切片和跨函数属性共享。标量增强赋值和已保存的绑定方法本来正常。专项 58/170 → 170/170。

八个原例及预期未改，两组隔离构建各自字节一致，专项无新增回归。
