# MiniPy 递归改进 · 第 28 轮

[下载 SB3](../../../../MiniPy_v5.4_round65_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_28_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`5f4f4dd7ba901e951e9cbe4133cf6bc333f9c9b5`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`42296ec486d2ee21ce720f89c31222d487aabafdc7a50b240730f5d023ca6121`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=22f0a6b7fc8a2ec3913b9da8db326b160086724e32a8a313efb3ef3763bb973b MINIPY_CYCLE=28 node build.cjs BASE.sb3 OUT.sb3 patches/o012_slice_delete.cjs
```

- O012：`list.extend()` 先保留正确的接收者，再求值参数并写回；参数触发嵌套 `__getitem__` 时不再丢失临时接收者。原例与 23 个专项对照通过，覆盖自定义切片删除、负步长、回调异常及索引接收者。未改切片删除分派本身。
