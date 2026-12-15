# MiniPy 递归改进 · 第 173 轮

[下载 SB3](../../../../MiniPy_v5.4_round210_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_173_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`30393d6f802920b2830a9c55728114db18a9c65f`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 5 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`3514d9f604aceba0347b53de8346e23be74e978a925a2150b6dfd9ae367ca76d`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=84f3dd5abbea7705521c8cb65979d2bdb699e178e5146192ae78f7684ef32c9f MINIPY_CYCLE=173 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/descriptors.cjs patches/iteration.cjs patches/repr.cjs patches/writeback.cjs
```

# C173 / Round 210 repair notes

R209 baseline: 293/300 exact, 5 terminal errors and 2 output mismatches. No frozen program or oracle changed.

- O013/O050: retain the bound native list membership receiver across an inherited property rebind; bind genuine int.__round__ explicitly while ordinary round continues to dispatch the subtype override.
- O021: class subscription uses its actual metaclass get/set hooks and preserves the evaluated key and operand references across the in-place update.
- O022/O030: len and reversed use actual metaclass methods; a descriptor's reversed callback retains the old list after class attribute replacement.
- O045: dict(named=value) retains mutable references through a decorated inherited classmethod and preserves the outer construction receipt across nested value evaluation.
- O049: direct repr on a class invokes its real metaclass hook, including the original mutation before a guarded match.

Isolated runs matched all seven unchanged originals and 141/143 paired controls. The two failed probes reproduced existing behavior unchanged: quoting the representation of int itself and saved repr aliases after builtin name shadowing. Seven additional dict diagnostics passed separately.
