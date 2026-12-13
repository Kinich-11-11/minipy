# MiniPy 递归改进 · 第 35 轮

[下载 SB3](../../../../MiniPy_v5.4_round72_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_35_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`41a63b727705ed45e644a09ad720fd60f184f9c1`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`c0e932e0b9513b6ec022916c0ae495078c4b3647a9484cd040969bb36b5a780f`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=aa8abdd21addc1a0a34c5ef163daaddce88f60946d67d3fe7c345d846274bc21 MINIPY_CYCLE=35 node build.cjs BASE.sb3 OUT.sb3 patches/dict_update_mapping.cjs
```

- C35-O-032: direct and saved dict.update methods now consume custom mappings via keys() and __getitem__() before falling back to an iterable of key/value pairs. Focused controls verify prior writes survive an error, keyword values apply after the positional source, and argument evaluation and receiver rebinding retain their ordering. The original and 49 focused controls passed (11/50 before, 50/50 after); two builds were byte-identical. Original program and expected output were unchanged.
