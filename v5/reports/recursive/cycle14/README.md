# MiniPy 递归改进 · 第 14 轮

[下载 SB3](../../../../MiniPy_v5.4_round51_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_14_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`8284d36c62a55c2ff5ecf2d81729c09ad8b0f02d`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 287 | 300 |
| 运行报错 | 13 | 0 |

从未通过到逐行一致：13 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`11daa20f96a3af15acdcf386a121b657eb90964ad95088ec810601746b9aaf2e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=1d163af6d711d218ae62cd6e24e50032806f97b60fbfb97840ae64fa85c43987 MINIPY_CYCLE=14 node build.cjs BASE.sb3 OUT.sb3 patches/o_augmented_slice.cjs patches/o_callable_sort_key.cjs patches/o_called_lvalue.cjs patches/o_chain_identity.cjs patches/o_iter_extrema.cjs patches/o_path_unpack.cjs patches/o_reverse_children.cjs patches/o_setter_rhs_reference.cjs patches/o_stacked_methods.cjs patches/p_dict_update.cjs
```

## 13 个原例的修复

所有原程序冻结后未改。完整源码、Round50 实际输出和 CPython 预期都在验证包的 `evidence/baseline-issues.md`。这里按共同原因归类，补充探针不计入原程序的通过数。

| 原例 | 修复内容 |
| --- | --- |
| O001、O003 | 对单个可迭代对象，极值选择逐项运行 `key`，保留真正选中或备用对象的引用。同值保留首项，异常发生后不继续取值。 |
| O008、O009、O038 | 修正多层属性或列表切片的增量赋值，保留链式 `is/is not` 的中间对象引用；反转时仍共享原有子列表，不把内容复制成另一个对象。 |
| O011、O019 | 多目标赋值允许函数调用结果作为属性接收者，并沿用右侧先求值、各接收者只求值一次的顺序。非法目标在任何右侧副作用前被拒绝。 |
| O012 | 通过 setter 赋值时，把右侧真正的容器引用传入回调，而不是只传可打印的值。 |
| O015、O016 | 解包时处理星号属性与括号里的分组目标，逐层校验数量并按原顺序写入。 |
| O022、O024 | 叠加的普通方法装饰器按源码顺序求值、逆序应用；可调用对象作排序键时正确绑定接收者。 |
| P011 | `dict.update` 可作为绑定方法保存和调用，维持原字典的共享引用和迭代中途报错前已经产生的更新。 |

## 补充探针的已知边界

本轮没有宣称覆盖任意装饰器顺序、任意下标形状或完整迭代器身份行为。仍有若干旧补充差异：普通（非增量）深层切片赋值、部分 `next/list(iter(...))` 的行引用、同名内置遮蔽，以及动态 `setattr` 的复合第三参数或显式绕过属性路径。都与正式 300 原例分开记录。

解包扩展的补充边界也单列：部分以星号或括号开头的整行尚未进入新路径，惰性迭代器交付的无引用空列表在个别场景仍不能保持身份。正式原例不靠更改测试绕过这些问题。

按调整后的验证范围，保留新原例 300/300 的全量复测，旧回归由已通过的 4,229 条底库预先分层抽取 100 条，100/100 严格通过。抽样条件与结果见证据；其中 55 条复用同一构建中已经完成的实际结果，其余逐项补测。停止全量旧回归，不把未跑完的旧例计为通过。
