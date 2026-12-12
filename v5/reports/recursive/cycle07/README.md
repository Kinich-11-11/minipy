# MiniPy 递归改进 · 第 07 轮

[下载 SB3](../../../../MiniPy_v5.4_round44_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_07_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`695f7eb1cdccc75ce7ba7ff5f25b09e66988a6fc`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 283 | 300 |
| 运行报错 | 17 | 0 |

从未通过到逐行一致：17 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：1434/1434 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`c46844521a9577bfcbb30112befe359683b4a2f292b6ad8639205368f34b0330`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=100db9bd5a37e58c0cc6baee77c0a0bc6404f56a5e7d2d381633d138caab00f4 MINIPY_CYCLE=07 node build.cjs BASE.sb3 OUT.sb3 patches/G-super-proxy.cjs patches/P-bound-methods.cjs patches/P-bound-sets.cjs patches/class-alias.cjs patches/explicit-property.cjs patches/generator-context-v3.cjs patches/indexed-delete.cjs patches/tuple-mutating-item.cjs
```

## 修复概要

| 原例 | 修复 |
|---|---|
| O002、O008 | 显式调用属性描述符 `__get__` 时按接收者与类绑定；O008 还依赖修复后的 super 属性解析。 |
| O006 | 支持对下标表达式得到的对象删除属性，沿用已有删除器分派。 |
| O013、O016、O018、O019 | `super()` 可作为值保存，读取对应 MRO 位置上的属性或绑定方法。 |
| O015 | 类体内的方法别名注册为可调用项，同时保留原方法的词法所属类与身份。 |
| O028 | 生成器在挂起与恢复时保留上下文管理器状态，并防止 throw/close（含委托）重复回写旧副作用。 |
| O033、O034、O036、O037、O038、O039、O040 | 新增本轮覆盖的字符串、列表、字典和集合绑定内置方法。集合接收者保留引用，独立副本仍相互独立。 |
| O048 | 元组元素中的列表完成原地变更后，仍按 Python 规则拒绝把结果写回元组。 |

早期候选发现了链式方法别名身份回退，以及生成器恢复时重复回写日志的回退。最终版已修复这些回退并纳入对照。范围外的已知嵌套 finally 邻例单独核对，不计入本轮原例。
