# MiniPy 递归改进 · 第 156 轮

[下载 SB3](../../../../MiniPy_v5.4_round193_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_156_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`bebd96d0314029c91c63cff3d7d562ccef90d104`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 292 | 300 |
| 运行报错 | 6 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：8 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`d40d8e56210baf72524b49635b758e1082f5805319d255a77370999c55017ec4`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=80628edf7f723eb7b8c6e9e15a2819a2fb11b22f02977a23aa7178ebbcda17c1 MINIPY_CYCLE=156 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/format.cjs patches/match.cjs patches/properties.cjs
```

### 高级特性组合测试

首测 292 例通过、6 例报错、2 例输出不一致，没有限时未完成项。

- **实参求值和对象引用：**保存的类方法在嵌套求值时仍接收原来的可变对象。关键字展开检测到重复键后，不再求值之后的映射表达式；显式关键字组中已经开始的求值顺序保持不变。
- **增强赋值：**修复嵌套下标的 `-=`、`&=` 等写法，保留反向运算返回替换对象和原地集合操作之间的不同；自定义索引对象按读、写顺序分别转换。
- **模式和对象方法：**`int(...)` 匹配布尔值与整数子类，但捕获保留原始类型和身份。可保存属性描述符的 `__get__` 并调用，也可保存原生 `str.strip` 后对原接收者执行。

专项基线阶段的宿主进程中断分别补跑并保留证据。原有的部分 `property()` 构造与 Unicode 字面量转义差异不计入已修复项。
