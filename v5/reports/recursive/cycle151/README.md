# MiniPy 递归改进 · 第 151 轮

[下载 SB3](../../../../MiniPy_v5.4_round188_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_151_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`102ac1ed88e2cb2b0117fe32fcddeb2d9a6da440`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 275 | 300 |
| 运行报错 | 18 | 0 |
| 输出不同 | 7 | 0 |

从未通过到逐行一致：25 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`be2865147f665016b315b4322458b7c3b317bfa40fddccfe542c1a72d64205cd`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=25356918874c485db7a86ef308380d7ce1cf7c85957cf4547ee23c08be4c98b7 MINIPY_CYCLE=151 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/format.cjs patches/generators.cjs patches/properties.cjs patches/unwind.cjs
```

### 高级特性组合测试

首测 275 例通过、18 例报错、7 例输出不一致，没有限时未完成项。

- 内置调用和数值：处理大整数与浮点精确比较后的布尔值存储，保留 `Pow`、`Format` 等用户类的大小写区分，以及自定义关键字映射失败时的异常类型。
- 容器与迭代：保留字典并集与 `**` 展开后传参的对象引用；修复绑定后的列表排序和集合方法，以及在读取 key/reverse 参数后才开始遍历排序源。
- 异常与生成器：识别行内 `except*` 并保留原始分组行为，保留 `list.extend` 在迭代报错前已经添加的部分，支持以 `yield` 为首项的返回表达式继续执行。
- 对象与格式化：修复闭包从 lambda 返回可变对象、显式槽位描述符、实例 `__call__` 与调用语法的区别，以及保存 `str.format`／`format_map` 方法后再调用的行为。

本轮不是完整 Python 兼容性承诺。专项对照中记录了仍未覆盖的边界，如非首项 yield 和经函数返回列表的部分星号展开。

第一版整合构建通过 299/300。新实例单跑 N-019 正确，但在同一个解释器实例中先运行 G-049 再运行 N-019，参数计数残留会让新加的类调用快路径误把列表实参拆成标量。保留了这次失败的记录；修订只在进入该快路径时把实参解析计数初始化为本次调用的值，未改测试、预期或抽样名单。
