# MiniPy 递归改进 · 第 37 轮

[下载 SB3](../../../../MiniPy_v5.4_round74_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_37_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`272f109cdb2c23e8ddc42fa8b72d032cde61ec6b`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 298 | 300 |
| 运行报错 | 2 | 0 |

从未通过到逐行一致：2 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`dd5960873218b63cf3456184bd6e8da15464b56d4832239b62a16f9d0b13e1ea`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=0fef8734f4e1efd8c8a8c77efc61cdd06d5348dbddc07fdac33d8380e25f67f0 MINIPY_CYCLE=37 node build.cjs BASE.sb3 OUT.sb3 patches/parcel_order.cjs
```

- C37-O-012: compare custom operands in the direction required by min/max, keeping original instance identity, first-winner ties and candidate state across nested comparison callbacks.
- C37-O-015: perform stable reverse sorting without reversing equal-key groups; evaluate reverse once. Both original programs plus 55 focused controls passed (26/57 to 57/57), with two byte-identical builds. No modifications to the original programs or expected output.
