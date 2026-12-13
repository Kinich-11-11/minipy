# MiniPy 递归改进 · 第 13 轮

[下载 SB3](../../../../MiniPy_v5.4_round50_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_13_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`846417fe44453cfe72821639d943e6181871f92b`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 7 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：3787/3787 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`1d163af6d711d218ae62cd6e24e50032806f97b60fbfb97840ae64fa85c43987`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=4d94497a7e5e9ed495e3cc8471555f188df0e28267154e15b967bdddccb9b0ed MINIPY_CYCLE=13 node build.cjs BASE.sb3 OUT.sb3 patches/o_context_dict_alias.cjs patches/o_descriptor_priority.cjs patches/o_live_generator_items.cjs patches/o_min_selector.cjs patches/o_nested_inplace_alias.cjs patches/p_tuple_stack.cjs
```

## 7 个原例的修复

所有原程序冻结后未改。验证包里的 `evidence/baseline-issues.md` 保留完整程序、Round49 实际输出和 CPython 预期。正式原例与补充探针分别统计。

| 原例 | 修复内容 |
| --- | --- |
| P015 | `s.extend(s.pop())` 求值后扩展的是仍然存活的源列表，而不是参数求值前的旧快照。 |
| O002 | 无 `key` 的 `min/max` 选中元素时保留实际对象引用；同值仍选首项。 |
| O006 | 列表元素的增量运算保留正确的子列表引用和更新前解析的目标，不把普通赋值改为原地变更。 |
| O011、O012 | 真正的属性描述符优先于实例字典，直接从字典读取注记仍然可用；类侧也按继承顺序返回最近声明的属性及其访问器。 |
| O026 | 多目标赋值写入实例属性时携带右侧各项真正的容器引用，与单独赋值保持一致。 |
| O047 | 恢复列表迭代中的生成器时读取活跃列表的当前项；新建的列表副本和重复列表保持自己的外层引用，同时保留内部元素的共享关系。 |

## 补充探针的已知边界

以下既有边界不计入“已修复”：部分带 `key` 的生成器极值、极值的 `default` 参数及未物化的迭代器、`sorted` 中部分行身份；以调用表达式作为解包左值的接收者、函数返回容器的少数引用、以及子列表切片作为增量赋值目标的情形。

旧用例 G-L19-149 在并行首测的 90 秒预算内未完成；单进程复跑用时约 53.7 秒，完整输出与 CPython 一致，复跑后计入通过数。

另将 350 条独立且不重复的补充对照在最终构建上全部重跑，350/350 严格通过，不计入上述 300 条原例和 3,787 条旧回归。
