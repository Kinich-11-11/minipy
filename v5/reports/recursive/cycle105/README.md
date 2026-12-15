# MiniPy 递归改进 · 第 105 轮

[下载 SB3](../../../../MiniPy_v5.4_round142_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_105_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`1448b879001eb0f3d939be5448743ffeeb873090`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 295 | 300 |
| 运行报错 | 5 | 0 |

从未通过到逐行一致：5 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`cb5bb50cbaaa9fb2b698a7f977141e3cd5cc61ae0ab25d808acbe794e4d6abed`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=c0d53a20c474ade01d0561bc4439554d2371eeb92c179199ed4e315fd0845c55 MINIPY_CYCLE=105 node build.cjs BASE.sb3 OUT.sb3 patches/row-identity.cjs
```

# 第 105 轮修复说明

基线 295/300。C105-O-011 至 015 共用一个根因：list(对象) 收集生成器式 __iter__ 时丢弃列表引用身份，使值相同的浅拷贝被 is 误判为同一对象。保留既有引用，并给收集到的匿名新列表保留独立身份；不改一般 is 判断。

原例和 CPython 预期未改。两次隔离构建逐字节一致，五个原例实际运行均通过。125 个独立配对检查从 37 项通过提高至 121 项，另有 25 项诊断通过；4 项既有差异不变，无新增回归。
