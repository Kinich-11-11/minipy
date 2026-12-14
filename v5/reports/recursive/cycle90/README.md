# MiniPy 递归改进 · 第 90 轮

[下载 SB3](../../../../MiniPy_v5.4_round127_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_90_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`75f1c59cfae32f93a551e9fd0dec9f49a99334b1`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 285 | 300 |
| 运行报错 | 15 | 0 |

从未通过到逐行一致：15 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`c5583ce520cf52b4990c0d625eb6fb4dd1a52c839313bc1a4c5bf9674ec648fe`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=61c04eb185a9d98430238ec6b22685e27112a396f08ce7912fd6cd4926380a3a MINIPY_CYCLE=90 node build.cjs BASE.sb3 OUT.sb3 patches/class-descriptor-unpack.cjs patches/set-genexpr-condition.cjs
```

# 第 90 轮修复说明

- C90-O-011～015：类体多目标赋值先完整求右侧，再有界解包并核对数量，按顺序写入；类创建完成后再运行描述符的 `__set_name__`。类内赋值不会提前触发描述符读取。专项 11/204 → 200/204，剩余四例为既有的类体单名列表别名偏差。
- C90-S-001/006/011/016/021/026/031/036/041/046：集合运算的方法不再把无外层括号的生成器解包目标里的逗号误作实参分隔符，交集在满足 CPython 短路条件时停止推进。专项 60/136 → 136/136。不改全局参数解析或 `set.update`。

15 条原例及其输出预期不变，两组重复隔离构建分别字节一致，专项无新增回归。
