# MiniPy 递归改进 · 第 73 轮

[下载 SB3](../../../../MiniPy_v5.4_round110_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_73_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`47fabb318568dacaa1f95f42ed928c7a0873fbbe`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`ecf8b1ccb19657653c09c08433c3017be41cb13605f0173f0731c297c6358630`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=295124c4774925c59fb8ff2b5abd82e223a88d62ad9eff15bf6c5ab2e93204e6 MINIPY_CYCLE=73 node build.cjs BASE.sb3 OUT.sb3 patches/nested-iteration.cjs
```

# 第 73 轮修复说明

C73-O-016：委托给原生列表的 `yield from 名称` 使用了旧快照，前向生成器看不到暂停期间追加的元素；反向快照原本正确。现在按生成器保存列表引用，在推进时刷新内容并保持游标。原程序与预期输出不变，两次独立构建字节一致，原例均输出 `1 [2, 7, 3, 4, 5] [[1, 2, 7], [3], [4, 5]]`。

专项对照 20/89 → 88/89，无新增回归；`next(generator)` 返回嵌套列表时已有的别名偏差未处理。
