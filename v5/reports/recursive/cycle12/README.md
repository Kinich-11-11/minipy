# MiniPy 递归改进 · 第 12 轮

[下载 SB3](../../../../MiniPy_v5.4_round49_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_12_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`96f96217d28a508fef0f392e427100c4773a568b`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 281 | 300 |
| 运行报错 | 19 | 0 |

从未通过到逐行一致：19 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：3305/3305 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`4d94497a7e5e9ed495e3cc8471555f188df0e28267154e15b967bdddccb9b0ed`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=c106ca562be635d218d5f4d6357a7cb070d75ae14c2cecda8799744c68cf0452 MINIPY_CYCLE=12 node build.cjs BASE.sb3 OUT.sb3 patches/fresh_list.cjs patches/n_mixed_power.cjs patches/o_case_class_call.cjs patches/o_composed_callable.cjs patches/o_dynamic_method_kind.cjs patches/o_extend_bound.cjs patches/o_property_owner.cjs patches/o_subtract_slot.cjs patches/o_tuple_subscript.cjs patches/o_with_delegate_collect.cjs patches/s_nested_finally_precedence.cjs patches/s_with_suspend_pc.cjs patches/set_receiver.cjs
```

## 19 个原例的修复

所有原程序冻结后未改。验证包的 `evidence/baseline-issues.md` 保留完整源码、Round48 实际结果和 CPython 预期输出。原程序和用于定位的补充探针分别统计。

| 原例 | 修复内容 |
| --- | --- |
| G027、P037 | 新建外层列表时不继承元素的容器引用；集合方法调用清除临时接收者遗留的旧引用。两种错误曾导致修改一个容器时意外影响另一个。 |
| N011 | 大整数与浮点指数混算时走数值幂分支，而不是把大整数当作普通对象。 |
| S041、S043 | 同一执行帧优先交由当前内层异常处理，再运行外层清理；普通上下文回调不覆盖生成器实际挂起的位置。 |
| O001–O005 | 在继承链上按最近的真实声明决定是否调用属性访问器；子类普通字段可遮蔽父类属性，保留已有描述符的读、写、删规则。 |
| O006、O007、O010 | 保留动态重绑的静态方法、类方法及其实际接收类，保证继承和保存后的绑定仍正确。 |
| O013 | 被委托的生成器正常耗尽时也要执行当前帧的上下文清理，不能被末尾空行跳过。 |
| O017 | 读到 `list.extend` 时保留与原列表的绑定；消费惰性迭代器时逐步提交，因此中途抛错后，调用者能检查或回滚真实前缀。 |
| O027 | 列表下标位置执行 `-=` 时优先调用对象的 `__isub__` 并正确写回。 |
| O029 | `obj[x, y]` 读取把 `(x, y)` 作为一个元组键交给 `__getitem__`，与写入路径一致。 |
| O031 | 裸内置函数经过构造器参数、实例字段和组合闭包时保留可调用引用，不把函数名字符串当作函数。 |
| O036 | 类名查找遵守大小写与用户名称遮蔽，不把用户的 `Map()` 类当成内置 `map`。 |

## 补充探针的已知边界

正式原例和旧回归之外，仍有个别既有补充失败：直接改实例 `__dict__` 与只读属性长链冲突、祖先普通属性与孙类 `property` 的元数据查找、非大整数专用路径的负底数分数幂、对部分大整数值调用 `isinstance`、几个集合和内部列表的对象身份边界。这些未计入已修复的例数。

构造器保存可调用引用的额外边界尚未完全覆盖：`pow` 作为字段、先用局部名保存再传入构造器，以及参数个数不合法时应抛出的异常类型。对应三项独立补充探针在 Round48 与修复候选上都没有和 CPython 一致，不计作通过。

旧用例 G-L19-149 在并行首测的 90 秒预算内未完成；随后单进程复跑用时约 53.5 秒，完整输出与 CPython 一致，复跑完成后才计入通过数。

另将 384 条独立且不重复的补充对照在最终构建上全部重跑，384/384 严格通过，不计入上述 300 条原例和 3,305 条旧回归。
