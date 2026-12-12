# MiniPy 递归改进 · 第 06 轮

[下载 SB3](../../../../MiniPy_v5.4_round43_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_06_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`3c2f9cc830b8b7cbc5ab98b2a31bfa6e4ab3b6fe`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 288 | 300 |
| 运行报错 | 12 | 0 |

从未通过到逐行一致：12 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：1102/1102 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`100db9bd5a37e58c0cc6baee77c0a0bc6404f56a5e7d2d381633d138caab00f4`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=9050dd74e1f64a04f1845afdf35e541c3704c8a6d9400b9692ef004b5638e8c8 MINIPY_CYCLE=06 node build.cjs BASE.sb3 OUT.sb3 patches/G-super.cjs patches/P-method-builtin.cjs patches/P-method-field.cjs patches/P-method-join.cjs patches/default-reference.cjs patches/descriptor-fallback.cjs patches/dynamic-bases.cjs patches/fresh-set-results.cjs patches/getattr-reference.cjs patches/live-set-attributes.cjs patches/qualified-property.cjs
```

## 修复概要

| 原例 | 修复 |
|---|---|
| V018、O030 | 让本轮覆盖的字符串和列表成员可作为绑定回调使用，保留接收者与共享引用。 |
| V018 | 直接传给 `str.join` 的内联生成器沿原有即时消费路径执行，不再累加生成的临时代码；没有提高行数上限。 |
| O003 | 描述符读取抛出 AttributeError 时允许 `__getattr__` 接手，其他异常照常传播。 |
| O007 | 识别继承属性的限定 setter/deleter，保留原 getter。 |
| O013、O015、O020 | 支持显式 super 参数与类方法中的合作式调用，区分词法所属类和运行时接收者。 |
| O014 | 从局部或捕获变量解析已注册的基类；不扩展到任意基类表达式。 |
| O025 | 读取共享集合时返回当前引用；集合复制和无参数派生操作仍返回独立结果。 |
| O026、O028 | 区分省略的默认参数与显式实参；动态属性读取保留已经建立的容器引用。 |
| O047 | 计算 f-string 内嵌调用时保存当前替换字段的词元，恢复时不重扫整行。 |

测试工具在超时或解释器栈残留后使用新进程再运行后续用例，避免把前一例的状态误判成后一例的报错。历史记录不作追溯修改。
