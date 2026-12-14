# MiniPy 递归改进 · 第 86 轮

[下载 SB3](../../../../MiniPy_v5.4_round123_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_86_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`49364e1c11901ff40b624684fb483d9efab14d74`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 4 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`05cb73167c9f3ca48e2b6401a240515f28a81ac252bba936692ed947b073a819`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=97017bf01ebbfb35f375fd4dd6787f31655c4ba5406dd072419214e98f63d596 MINIPY_CYCLE=86 node build.cjs BASE.sb3 OUT.sb3 patches/string-index-arguments.cjs
```

# 第 86 轮修复说明

C86-O-039～042：原生字符串直接调用 `zfill`、`expandtabs`、带界 `find` 和 `split` 时，整数位置参数复用已有的 `__index__` 转换。字符串切片原本已支持此转换，未作改动。保存方法和关键字参数等其他入口未扩展，不声明 Unicode 或极端内存边界兼容。

四个原例及预期未改，两次隔离构建字节一致。专项对照 42/168 → 168/168，无新增回归或未完成。
