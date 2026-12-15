# MiniPy 递归改进 · 第 171 轮

[下载 SB3](../../../../MiniPy_v5.4_round208_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_171_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`4c93633c3f1159a5da735659ced9442d187f4b3f`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 292 | 300 |
| 运行报错 | 6 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：8 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`a1f97ed7a1a5e3e3a69fc3be09ccd7dca4e1a50da9f56891a573fa81383399b6`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=617cde3bf20a5e8f19167c39f6fdb73ceb28020a0f459d80f2c3e4b22543767a MINIPY_CYCLE=171 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/descriptors.cjs patches/iteration.cjs patches/match.cjs patches/unwind.cjs
```

# C171 / Round 208 repair notes

R207 baseline: 292/300 exact; 6 terminal errors and 2 output mismatches. No frozen original or oracle was edited.

- O013/O016: list materialization of a legacy sequence iterator invokes its length hint before the first fetch; lazy map preserves the canonical mutable reference returned by the sequence getter and callback.
- O031/O032: class and instance descriptor access select their own receiver, including explicit list.index. Explicit property.__set__ calls the original setter and preserves both the rebind and its exception.
- O049: class-valued context managers select enter and exit on the actual metaclass; a previously bound list method keeps the old receiver after exit rebinds the field.
- O050/S004: native isinstance honors the actual metaclass instance predicate, preserving argument order and tuple short-circuit.
- S003: invoke metaclass __prepare__ before the suite and write actual ordered class assignments and decorated definitions through the retained mapping, without replaying the completed suite.

Isolated compiled runs matched all eight unchanged originals and 133/133 paired neighboring controls. Five additional namespace diagnostics passed separately.
