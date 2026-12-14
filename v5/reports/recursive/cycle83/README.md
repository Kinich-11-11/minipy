# MiniPy 递归改进 · 第 83 轮

[下载 SB3](../../../../MiniPy_v5.4_round120_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_83_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`c5fa3adbf5979936250d8293b97cd3db9b383293`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`d1d6823663eb6ac782b5c5f53a99ee6fffe92a1109b5c0a991595ea226538883`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=4040f31313fb20ad9243b08c35c8d59ae587b85e933981911d64a8ccb8a9b3a6 MINIPY_CYCLE=83 node build.cjs BASE.sb3 OUT.sb3 patches/layered-mapping-alias.cjs
```

# 第 83 轮修复说明

C83-O-044：`*args` 收集位置参数时保留列表、字典和集合的实际引用，不再序列化成快照；新实参求值前清除上一参数留下的引用，避免把独立容器误认作共享对象。未更改原例及预期，原例两次均输出 `red green`，隔离构建字节一致。

180 个专项配对从 38/180 提升至 175/180，无新增回归。余下五例仅为既有集合显示顺序差异，没有算作通过；排序后的独立语义对照通过。
