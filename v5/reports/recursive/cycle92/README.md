# MiniPy 递归改进 · 第 92 轮

[下载 SB3](../../../../MiniPy_v5.4_round129_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_92_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`f59a8c6fb2637251b9cd8567d1f1de8bf38f3aac`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 295 | 300 |
| 运行报错 | 5 | 0 |

从未通过到逐行一致：5 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`a93bf833bf8ede01c13321bc3fe4d4f9450933ad1987d782eb90212e686119ff`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=949bf3d4251e54b355d34d2310103d493529ad916c3d962bff1caf458d214aa4 MINIPY_CYCLE=92 node build.cjs BASE.sb3 OUT.sb3 patches/property-factory.cjs
```

# 第 92 轮修复说明

初测 295/300。5 个失败均发生在从局部函数构造 property(read, put)：参数元组被当成单个 getter，且普通类字段写入未注册动态描述器。修复位置参数解析、局部访问器捕获、类属性注册和继承、显式访问器调用，不改原程序及 CPython 预期。

C92-O-041 至 045 在两次独立隔离构建中均与 CPython 输出完全一致；两次 SB3 逐字节相同。128 个配对控制全部通过（基线 12 通过、108 报错、8 输出不符）。未扩展缺失 getter、任意可调用对象、关键字构造或文档元数据。
