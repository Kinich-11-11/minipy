# MiniPy 递归改进 · 第 09 轮

[下载 SB3](../../../../MiniPy_v5.4_round46_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_09_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`40ea6262be57888ce8a3430203ec9bd5a419635e`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 280 | 300 |
| 运行报错 | 20 | 0 |

从未通过到逐行一致：20 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：2251/2251 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`2081f37e90c9494564f80867c31150e2bf16bdd0068c707db60a2c5c9f03fb77`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=41ccd5ce1ec151f1750a4fb95955f33135c90011ad8e5210c13e3e825054d47e MINIPY_CYCLE=09 node build.cjs BASE.sb3 OUT.sb3 patches/G-lambda-owner.cjs patches/G-nested-unpack.cjs patches/P-fault-deletion.cjs patches/P-fault-unwind.cjs patches/P-fault-yield.cjs patches/class-suite.cjs patches/dynamic-methods.cjs patches/generator-continuation.cjs patches/generator-values.cjs patches/indexed-op.cjs patches/instance-bound.cjs patches/set-disjoint.cjs patches/set-xor-update.cjs
```

## 修复概要

| 原例 | 修复 |
|---|---|
| G026 | 只为当前执行帧建立 lambda 的推导作用域，避免旧变量值使递归反复处理同一输入。 |
| S038 | 循环中的嵌套解包将字符串按字符迭代，不当作内部列表编码。 |
| S034、V015 | 补充集合对称差更新，让 `isdisjoint` 按迭代协议读取参数。 |
| O001、O002、O004、O005、O028 | 保存动态类字典中的函数，沿继承顺序读取并绑定到实例，保留更近的属性覆盖。 |
| O006、O007、O008 | 执行本轮覆盖的类体分支、迭代和下标写入，并让表达式读取已建立的类局部绑定。 |
| O012、O013、O014、O017、O019 | 保存生成器挂起时的增强赋值，正确传递委托、迭代器结束载荷和可变返回值，保持独立结果的身份。 |
| O029 | 显式调用 `object.__delattr__` 使用基础删除实现，避免回到覆盖方法，并保留描述符删除行为。 |
| O036 | 内层异常捕获不丢弃外层 `finally` 的待传播异常；生成器仍先交出 `finally` 的末尾值，恢复时再传播。 |
| O047 | 下标增强加法在原地方法返回 NotImplemented 后，按反射运算结果完成对象写回。 |

保留所有冻结原例、预期输出和原始失败证据。方法遮蔽和生成器提前抛错的候选回退都纳入专项验证；不把原有、范围外的诊断差异算作已修复。
