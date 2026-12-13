# MiniPy 递归改进 · 第 17 轮

[下载 SB3](../../../../MiniPy_v5.4_round54_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_17_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`8e4ddd2030d81b52cdacd5120496de4043e07faa`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 295 | 300 |
| 运行报错 | 5 | 0 |

从未通过到逐行一致：5 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`f79497d9011f986ef0c013766bf3dea6209d95fc0d32b1395cb06d91d2cf163e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=41c0d0f2215ec6a75bf60009fc183f9bb8a5e969da533d2abc1d68277714fe2f MINIPY_CYCLE=17 node build.cjs BASE.sb3 OUT.sb3 patches/c17_nested_slices.cjs patches/o022_dict.cjs patches/o_nested_rethrow.cjs
```

## 5 个报错原程序的修复

| 原例 | 修复 |
| --- | --- |
| S012、S026、O042 | 嵌套切片赋值和删除共享目标解析逻辑，例如 `del qs[lane][:m]` 与 `self.pixels[y][x:x+len(row)] = row`。保留接收者和下标的一次求值，把变化写回实际对象，并沿用范围、步长及自定义下标方法的检查。 |
| O022 | `dict(g)` 消费生成器当前位置剩余的键值对，不再把生成器当作普通序列而返回空字典。遇到无效键值对立即停止，不多读下一项。 |
| O038 | 外层 `except` 中的内层处理器先处理异常，再执行其外围的 `finally`，避免提前或重复清理。 |

旧回归只抽取上一构建有严格实测依据的 100 条；独立定位探针与正式用例分开统计。
