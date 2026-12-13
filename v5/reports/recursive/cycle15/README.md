# MiniPy 递归改进 · 第 15 轮

[下载 SB3](../../../../MiniPy_v5.4_round52_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_15_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`5c0cf9017e459255eb3f4ae5b0b1c780b8a11dcf`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 292 | 300 |
| 运行报错 | 8 | 0 |

从未通过到逐行一致：8 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`b52c7c10d9f265fb870827eab1ae8bb6b7a21cfe2e5baa5114834e206ea521f8`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=11daa20f96a3af15acdcf386a121b657eb90964ad95088ec810601746b9aaf2e MINIPY_CYCLE=15 node build.cjs BASE.sb3 OUT.sb3 patches/g_range_attributes.cjs patches/o_callable_member.cjs patches/o_closure_list_return.cjs patches/p_star_print.cjs patches/v_nested_extend.cjs
```

## 问题与修复

完整原程序源码、Round51 实际输出和 CPython 预期输出见验证包的 `evidence/baseline-issues.md`。下面按共同语义归类，补充探针不计入正式通过数。

| 原例 | 修复范围 |
| --- | --- |
| G039 | 容器与循环传递 `range` 时应保留 `start`、`stop`、`step` 和已验证的类型识别，包括负步长与空范围。 |
| P010、P020 | 允许在 `print` 与普通 Python 函数中对字典视图进行星号展开，保留顺序并正确处理空视图。 |
| V002、V004、V020 | 向字典内的嵌套列表或 `setdefault` 返回的列表追加生成器元素时，写回真实的目标列表。 |
| O008 | 识别实例属性及继承的普通可调用对象属性，遵守实例遮蔽与描述符优先规则。 |
| O028 | 从闭包返回捕获的可变列表时保留共享引用，后续回调的修改对原引用可见。 |

## 已知边界

抽样验证不等于全量旧用例都通过。本轮未开发 `range` 的惰性、不可变性、切片及 `repr` 等完整语义。含可变列表和元组的字典中，修改列表时个别场景会覆盖相邻元组槽；这一现象也在未使用星号展开的 Round51 基线复现。另一个旧版边界仍未解决：多参数 `print` 在后续实参改变前面实参引用的列表时，个别场景仍可能打印较早的快照。这不同于本轮 O028 的闭包返回引用问题。

按调整后的验证范围，保留新原例 300/300 的全量复测，旧回归由已通过的 2,867 条底库预先分层抽取 100 条，100/100 严格通过。抽样条件与逐项结果见证据，100 条均在最终构建上实跑。停止全量旧回归，不把未跑完的旧例计为通过。
