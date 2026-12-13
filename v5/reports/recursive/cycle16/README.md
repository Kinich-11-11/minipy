# MiniPy 递归改进 · 第 16 轮

[下载 SB3](../../../../MiniPy_v5.4_round53_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_16_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`4d243383768af6e9b012adce46d958fd97d812ea`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 4 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`41c0d0f2215ec6a75bf60009fc183f9bb8a5e969da533d2abc1d68277714fe2f`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=b52c7c10d9f265fb870827eab1ae8bb6b7a21cfe2e5baa5114834e206ea521f8 MINIPY_CYCLE=16 node build.cjs BASE.sb3 OUT.sb3 patches/o_chained_method.cjs patches/o_iter_membership.cjs patches/p_genexpr_code.cjs patches/v_aug_index_depth.cjs
```

## 四个报错的修复

| 原例 | 解释器修复 |
| --- | --- |
| V007 | 增量赋值的下标解析同时处理圆括号、方括号和花括号，不把字符串里的括号当成语法，同时保留下标的一次求值。 |
| O011 | 用户对象没提供 `__contains__` 时，成员检查依照已有的迭代或下标协议逐项读取，命中即停；显式 `__contains__` 仍优先。 |
| O028 | 支持直接调用由普通命名接收者的方法返回的可调用对象，例如 `undo.pop()()`。未宣称完整覆盖所有链式调用语法。 |
| P043 | 同一位置反复创建生成器表达式时复用临时代码，迭代状态仍各自独立。原程序无需提高 1,000 行的上限。 |

每轮旧回归只从上一构建有实测依据的用例中抽取 100 条。不将未抽中的旧用例或定位问题时写的小样例计入本轮通过数。
