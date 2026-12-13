# MiniPy 递归改进 · 第 23 轮

[下载 SB3](../../../../MiniPy_v5.4_round60_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_23_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`4dbf8f77f72e335f5de128505042f9527aa49a41`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 298 | 300 |
| 运行报错 | 2 | 0 |

从未通过到逐行一致：2 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`236dfe4c7e7c6ad883608779e8f6d599ec338776f49270e2060ef1f57fd82d2e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=da48e3f24599089703bb82d86d0755d5bb7b769e40ff5d7f60829e79ef84b6de MINIPY_CYCLE=23 node build.cjs BASE.sb3 OUT.sb3 patches/o001_seq_unpack.cjs patches/o036_list_subclass.cjs
```

- O001：序列未定义 `__iter__` 时，`for` 和显式 `iter()` 可通过 `__getitem__` 惰性取值，支持解包和用 `IndexError` 子类结束；标量元素仍按原语义报错。原例和 21 条专项对照通过。
- O036：类注册支持内置 `list` 作为基类，并在子类初始化前提供独立的列表存储；验证了常见变更、`super()` 和列表转换。原例和 13 条专项对照通过。不等同于完整 CPython 列表子类、原生存储或复杂 MRO。
