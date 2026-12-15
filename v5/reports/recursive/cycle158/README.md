# MiniPy 递归改进 · 第 158 轮

[下载 SB3](../../../../MiniPy_v5.4_round195_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_158_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`9e5f535247494930a74a2a2e61cce81b6d241be3`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 284 | 300 |
| 运行报错 | 12 | 0 |
| 输出不同 | 4 | 0 |

从未通过到逐行一致：16 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`93a37bb0d9aceffea0f8310f85ab9eae8ce5f3ed8f0b1e1d4d435d7d43b45baa`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=c61ad5a920f34ca6ba4fcdc889b94eb9f3ec51823364d5136ffe97e5be78810b MINIPY_CYCLE=158 node build.cjs BASE.sb3 OUT.sb3 patches/containers.cjs patches/format.cjs patches/generators.cjs patches/numeric.cjs patches/properties.cjs
```

### 高级特性组合测试

首测 284 例通过、12 例报错、4 例输出不一致，没有限时未完成项。

- **原生方法和子类：**补齐本轮覆盖的原生字典更新及删除、列表增强拼接及索引、集合更新和计数等调用，使用实际存储而非误调子类覆盖。元组的显式 `__repr__` 按存储顺序表示元素；字符串的显式 `__len__` 不影响子类本身的真值规则。
- **生成器与异常清理：**异常可委托给自定义迭代器的 `throw`；若内部 `finally` 结束时仍有待处理异常，外层 `with` 看到的是实际异常，因而可按规则抑制。修复星号解包保留映射产出的行引用，以及列表子类的原生反向迭代。
- **比较与转换：**修复字典子类继承相等比较时的底层数据读取、大整数与浮点排序键的精确比较，以及 `__complex__` 失败时错误回退到 `__float__` 的行为。

异常清理的两例由同一个补丁覆盖，并保留了两份未修改的冻结原例。已通过的专项对照不计入每轮 100 个旧例。
