# MiniPy 递归改进 · 第 21 轮

[下载 SB3](../../../../MiniPy_v5.4_round58_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_21_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2e9a098017974aa2da01ff386772bf2f1019aed1`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 4 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`b235607d871df0eedb37eda2fbcb4c02612078039f40fe024e8bef41aa6837d8`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=ed8ed8f9deb2aefb4de6b8a6a15e31cfbf899b1da6b1f51a233cae73f278ab87 MINIPY_CYCLE=21 node build.cjs BASE.sb3 OUT.sb3 patches/n016_orthogonal.cjs patches/o023_ishift.cjs patches/o047_map_iter.cjs patches/s020_chime.cjs
```

- **N016：** `0**0` 不再因位数估算为 NaN 误入大整数分支，从而恢复与整数 `1` 的去重行为。只调整正整数指数的大整数提升判断。
- **S020：** `dict(键值对迭代器)` 的快速路径复核重复字符串键，区分 `'01'` 和 `'1'`，保留插入顺序。未扩大其他键或 Unicode 比较语义。
- **O023：** 对象 `<<=`、`>>=` 优先调用原地方法；缺失或返回 `NotImplemented` 时按二元和反射方法回退，右值仅求值一次。未扩大其他运算符支持。
- **O047：** `map`、`filter` 可将内建 `iter` 及其别名用作惰性回调。此次未改变其他高阶函数的回调支持。
