# MiniPy 递归改进 · 第 174 轮

[下载 SB3](../../../../MiniPy_v5.4_round211_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_174_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`bcd3708fca4c9afeeaa3154fa78d605ccd3c00b1`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 5 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`cd67e5fb7c16850caef18d4bab3a959eb7a76865f01ef515cc8a1ed1cc805035`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=3514d9f604aceba0347b53de8346e23be74e978a925a2150b6dfd9ae367ca76d MINIPY_CYCLE=174 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/descriptors.cjs patches/match.cjs patches/metaattr.cjs patches/writeback.cjs
```

# C174 / Round 211 repair notes

R210 baseline: 293/300 exact, 5 terminal errors and 2 output mismatches. No frozen program or CPython oracle changed.

- O026: bind explicit tuple.__getitem__ to the original subtype and return the genuine element reference; ordinary subtype iteration still follows its override.
- O032: an augmented assignment to a nonlocal list retains the original target for reflected addition. If the callback mutates that list then raises, the mutation remains but no assignment is committed.
- O033/O037/O040: class deletion reveals the actual metaclass binding without changing a previously saved callback; metaclass setters keep explicit exception causes and do not commit failed stores; class descriptor AttributeError triggers actual metaclass getattr.
- O034: resolve dotted class patterns from the live class value each time a case is reached. A failed guard can change which class the next case sees.
- O039: report own slots/class-member collisions during class creation against the actual namespace; do not bind a rejected class or misreport successfully deleted entries.

All 7 untouched originals and 129/129 paired controls pass in isolated compiled TurboWarp verification; six additional class-construction diagnostics passed separately.
