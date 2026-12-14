# MiniPy 递归改进 · 第 45 轮

[下载 SB3](../../../../MiniPy_v5.4_round82_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_45_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`0749c1eb116429caab1f163a1d6bb23d6cc1a476`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 4 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`6bc9e2e0b54faadcb323c79eff7569faceff1ed9bb70933f374ebefa2b2622c5`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=e83e7e15a33b0911d6f2cb731c324da86885d48b0f940905b1130c38bbe1a52e MINIPY_CYCLE=45 node build.cjs BASE.sb3 OUT.sb3 patches/bound_send.cjs patches/spread_mapping.cjs
```

### Saved generator send method (C45-O-013)

Ordinary generator attribute lookup now returns a bound send method retaining the original generator and dispatching via the same engine path as a direct call. The original and 31 independent controls passed; no changes to generator expressions or other generator methods.

### Custom mapping spread (C45-O-021, C45-O-022, C45-O-025)

Ordinary function keyword spread and dictionary displays now consume custom mappings through keys() and __getitem__. Existing destination semantics distinguish duplicate keyword rejection from dictionary overwrite. All three originals and 48 focused controls passed. Separate built-in call parsing paths, including dict(**m), were not changed.
