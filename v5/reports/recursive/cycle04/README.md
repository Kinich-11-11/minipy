# MiniPy 递归改进 · 第 04 轮

[下载 SB3](../../../../MiniPy_v5.4_round41_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_04_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`a8c518394bc0048a46241f2a94784aeb6b778213`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 285 | 300 |
| 运行报错 | 15 | 0 |

从未通过到逐行一致：15 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：467/467 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`9131b5faf5afca02bd5d142de924f977e738f88d025210135bfce285457509c7`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=d9d5b345ba9713f31098c34cf7a977f781cf2d1294e9b2c3e0be6b491653a938 MINIPY_CYCLE=04 node build.cjs BASE.sb3 OUT.sb3 patches/G-exception-target.cjs patches/catch-before-finally.cjs patches/class-args.cjs patches/class-factory.cjs patches/inplace-product-write.cjs patches/lexical-deleter.cjs patches/lexical-open.cjs patches/lexical-yield.cjs patches/nested-finally.cjs patches/slice-indices.cjs
```

## 修复概要

| 原例 | 修复 |
|---|---|
| P046 | 支持构建切片对象并将其按指定长度转换为规范的起点、终点和步长。 |
| O010、O020 | 关键字与虚拟内置函数按大小写精确匹配，避免误认用户类 `Yield`、`Open`。 |
| O018 | 支持属性删除器及继承查找；子类的只读定义不会沿用父类删除器。 |
| O021、O022、O023、O025、O026、O028、O030 | 原地乘法结果按正确类型写回属性或下标，保留目标与右值的一次求值；异常不写回。 |
| O031 | 同层异常处理器先匹配完，再把未捕获异常交给 `finally`。 |
| O033 | 跟踪 `except … as` 局部绑定并在退出处理器时清除，区分未绑定局部与未定义名称。 |
| O035 | 生成器关闭时按顺序完成同一帧内每一层清理。 |
| O043 | 隔离工厂每次创建的局部类及其闭包，清除类型调用遗留的实参状态。 |

回归对照按完整源码去重，并排除本轮新原例。未将既有、超出本轮范围的邻近问题计入修复。
