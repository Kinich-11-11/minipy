# MiniPy 递归改进 · 第 132 轮

[下载 SB3](../../../../MiniPy_v5.4_round169_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_132_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2ba400ed282dfa30ef6561e16e6bb9eaaceb9788`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`01157679b026337a2584887bea8cafa8020f8b4fbbfbc03b9fbbc5002d7b34a6`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=54f6e0e03953d15ecf46a05574423f452ba6366683f2a67f137e6dde0d477113 MINIPY_CYCLE=132 node build.cjs BASE.sb3 OUT.sb3 patches/closed-starcall.cjs
```

# 第 132 轮修复说明

基线 299/300。C132-S-034 的根因是复制继承方法时漏写 global/nonlocal 的作用域元数据，使之后创建的闭包把已捕获变量误判为局部变量；不是星号参数展开问题。补齐继承方法复制时的元数据，不改通用绑定逻辑。

两次独立构建逐字节一致，原程序真实 RUN 均与 CPython 精确匹配。96 项独立配对控制由 36 项通过升至 93 项，无新增失败；3 项已在未修改的无继承基线复现，涉及全局写入后同名局部变量泄漏。
