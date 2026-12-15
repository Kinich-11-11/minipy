# MiniPy 递归改进 · 第 159 轮

[下载 SB3](../../../../MiniPy_v5.4_round196_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_159_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2fba56d79b2b40fec01a2ed3fdbafc35e0fc8cd6`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 281 | 300 |
| 运行报错 | 14 | 0 |
| 输出不同 | 5 | 0 |

从未通过到逐行一致：19 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`26468b2101126bf66a0452cbf347c1379db1144ee9ef43a42ef4657534bb75c8`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=93a37bb0d9aceffea0f8310f85ab9eae8ce5f3ed8f0b1e1d4d435d7d43b45baa MINIPY_CYCLE=159 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/generators.cjs patches/numeric.cjs patches/properties.cjs
```

### 高级特性组合测试

首测 281 例通过、14 例报错、5 例输出不一致，没有限时未完成项。

- **类描述符与运算：**二元、反向、比较、增强赋值、下标、真值和长度等操作，在已覆盖的类描述符场景中遵循继承和绑定顺序。描述符抛出的异常不会被误当成“没有该方法”而继续回退。
- **显式原生方法：**补齐本轮的字典相等与默认写入、列表重复、字符串成员判断和整数相加等显式调用，在正确使用底层数据的同时保留原有回调行为和引用。
- **类型与构造：**修复原生元组值与元组类对象的类型判断；字典子类的 `fromkeys` 经相应构造和写入钩子，重复使用同一默认对象。
- **异常变量与清理：**`except ... as` 的目标重绑不应改写旧对象的别名；恢复异常变量清理后，`finally` 仍能修改原列表。

专项中发现的同一类重复声明边界已有独立记录，不计入已修复项。未改原程序或 CPython 预期。
