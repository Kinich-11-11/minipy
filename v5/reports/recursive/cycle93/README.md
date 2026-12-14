# MiniPy 递归改进 · 第 93 轮

[下载 SB3](../../../../MiniPy_v5.4_round130_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_93_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`d35dbcdf6d10b52d5a922703d31b04faa3bcc408`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`df742a62c6e2e762cd93b1b5280e62167b2ad047e986614c0cca527fce0d19bf`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=a93bf833bf8ede01c13321bc3fe4d4f9450933ad1987d782eb90212e686119ff MINIPY_CYCLE=93 node build.cjs BASE.sb3 OUT.sb3 patches/context-alias.cjs
```

# 第 93 轮修复说明

基线 299/300。C93-O-015 的嵌套 with 在相同退缩进位置关闭多层时，仅最内层检查循环是否会继续，导致外层管理器提前退出。调整退栈逻辑，对每一层分别检查循环边界；字典别名逻辑未改。

未修改原程序与 CPython 预期。两次隔离构建逐字节相同，原例真实运行输出 [6, 15, 16, 40]，与 CPython 一致。104 个独立配对控制从 36 个通过提升至全部通过。
