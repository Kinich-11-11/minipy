# MiniPy 递归改进 · 第 22 轮

[下载 SB3](../../../../MiniPy_v5.4_round59_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_22_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2a2f8142f5203e9abed953e56e772e1219696a26`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`da48e3f24599089703bb82d86d0755d5bb7b769e40ff5d7f60829e79ef84b6de`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=b235607d871df0eedb37eda2fbcb4c02612078039f40fe024e8bef41aa6837d8 MINIPY_CYCLE=22 node build.cjs BASE.sb3 OUT.sb3 patches/p034_ledger.cjs
```

- 修复 P034：`try` 正常退出后，继续查找同级的 `except`，不再漏掉多条 `except` 之后的 `else`。原程序及 28 条专项对照通过；未改动异常匹配路径。
