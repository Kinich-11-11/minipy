# MiniPy 递归改进 · 第 11 轮

[下载 SB3](../../../../MiniPy_v5.4_round48_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_11_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`b0748625a7d416c320818aedb11abf080717ced0`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 291 | 300 |
| 运行报错 | 9 | 0 |

从未通过到逐行一致：9 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：2833/2833 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`c106ca562be635d218d5f4d6357a7cb070d75ae14c2cecda8799744c68cf0452`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=6ee7c9d3e7590c58d94b8f058bf97b99f70701f337e3ce8d5cbaad43adcfaf10 MINIPY_CYCLE=11 node build.cjs BASE.sb3 OUT.sb3 patches/o_aug_yield_from.cjs patches/o_decorated_bound.cjs patches/o_generator_throw_resume.cjs patches/o_instance_precedence.cjs patches/o_property_accessors.cjs patches/o_slice_index_write.cjs patches/o_super_expression.cjs patches/v_membership.cjs patches/v_set_order.cjs
```

## 9 个原例的修复

所有原程序冻结后未改。验证包里的 `evidence/baseline-issues.md` 保留完整源码、Round47 实际输出和 CPython 预期。正式复测运行完整原件，探针只用于补充验证。

| 原例 | 修复内容 |
| --- | --- |
| O005 | 只把确实带调用括号的 `super().name(…)` 交给方法快捷路径；读取继承属性后继续算术的表达式走既有属性解析。 |
| O008 | `property` 暴露它实际保存的 `fget`、`fset`、`fdel`，缺失的访问器返回 `None`；调用保存的访问器时不误用子类覆盖。 |
| O010、O039 | 注册装饰器返回的方法时同步类属性和调用记录，使实例方法正确绑定接收者。修正动态类方法和实例显式可调用值的查询先后，保留已有描述符路径。 |
| O012 | 支持将委托生成器的返回值用于单名左值的增量赋值；挂起期间保存原值与引用，恢复时不重复求值。 |
| O015 | 对挂起的生成器先匹配活动的内层异常处理，再执行该执行路径上的清理；避免陈旧异常状态阻止后续关闭。 |
| O023 | 切片写入、删除和列表弹出使用实际的 `__index__` 结果，保留列表变更和求值顺序。 |
| V027 | 对惰性迭代器逐项做成员查找，找到即停，不多消费下一项。 |
| V038 | 按单个可迭代实参的语义执行 `key=max/min`，并在聚合比较里尊重集合偏序。 |

## 补充探针的已知边界

部分既有边界未纳入“已修复”：子类静态方法或类方法覆盖动态父方法、通过实例字典注入同名只读属性、子类普通值遮蔽父类属性时的实例读取、普通函数内嵌套的异常清理，以及生成器在挂起的 `with` 内接收 `throw` 后的再交错。当前发布未扩大这些路径的修改范围。带 `yield from` 的增量赋值仅在本轮验证的单名左值和 `+=`、`-=`、`*=`、`/=`、`%=` 范围内支撑结论。

有一条既有长用例 G-L19-149 在并行首测的 90 秒预算内未完成；单进程复跑用时约 57.7 秒，原始输出与 CPython 完全一致，之后才计入旧回归通过数。

另将 387 条独立且不重复的补充对照在最终构建上全部重跑，387/387 严格通过，不计入上述 300 条原例和 2,833 条旧回归。
