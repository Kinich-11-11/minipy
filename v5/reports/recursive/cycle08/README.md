# MiniPy 递归改进 · 第 08 轮

[下载 SB3](../../../../MiniPy_v5.4_round45_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_08_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`86d455b4e8bcb0a8c3325e98f00deb00bab3d7c6`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 288 | 300 |
| 运行报错 | 12 | 0 |

从未通过到逐行一致：12 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：1840/1840 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`41ccd5ce1ec151f1750a4fb95955f33135c90011ad8e5210c13e3e825054d47e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=c46844521a9577bfcbb30112befe359683b4a2f292b6ad8639205368f34b0330 MINIPY_CYCLE=08 node build.cjs BASE.sb3 OUT.sb3 patches/G-string-operands.cjs patches/P-id-dict.cjs patches/base-resolve.cjs patches/exception-note.cjs patches/exception-unwind.cjs patches/generator-append.cjs patches/join-views.cjs patches/repeat-index.cjs patches/round-slot.cjs patches/suite-item.cjs patches/sum-start.cjs
```

## 修复概要

| 原例 | 修复 |
|---|---|
| P043 | 保存并恢复字符串方法的参数寄存器，避免嵌套调用覆盖已求值的外层参数。 |
| S024 | `str.join` 能按迭代顺序消费字典的键、值和条目视图。 |
| O007 | 保存列表接收者，在生成器成功恢复后用 `send` 的值完成追加；异常或关闭时不追加。 |
| O015、O018 | 退出上下文和展开 finally 时保留正在处理的异常，替换异常的上下文不再丢失。 |
| O020 | 按需创建异常注释列表，支持在同一异常上添加多条注释。 |
| O028 | 执行类体已声明列表或字典的首层普通下标赋值，不把它当成无效声明跳过。 |
| O031 | 动态类型创建接受本轮覆盖的多基类，并沿用既有 MRO 及类初始化流程。 |
| O038 | 自定义迭代器和反向迭代器返回的字典保留对象身份。 |
| O041、O043、O046 | 序列乘法回退到整数索引协议，舍入分派到对象协议，求和保留非默认起始值与对象类型。 |

所有原例保持冻结版本不变。对照回归保留旧通过项；额外未通过或仅集合显示顺序不同的探针不计为已通过。
