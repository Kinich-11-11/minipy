# MiniPy 递归改进 · 第 30 轮

[下载 SB3](../../../../MiniPy_v5.4_round67_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_30_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`120ffd1a7f35e165c594b76a3eb173917747ec83`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 297 | 300 |
| 运行报错 | 2 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：3 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`2587b5aeba87fe8e47c29b07086bff118689330eb16b5590b84588b33e2ceeba`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=04f162bf15057ca3263aa5fcc83ef264d8dae8f35a4a3819be9f6c5af450a65d MINIPY_CYCLE=30 node build.cjs BASE.sb3 OUT.sb3 patches/callable_key.cjs patches/next_default.cjs patches/visits.cjs
```

- C30-O-010: prevent unsuccessful direct attribute assignment or augmented assignment from writing back a stale value after evaluation throws. The iterator/next implementation is unchanged. Exact original and 27 focused controls passed.
- C30-O-028: let set() consume an instance through the existing iterator-driven set-update path, including a list subclass providing an iterator. Exact original and 23 focused controls passed. A separate known set identity limitation remains: distinct sets of equal contents can compare identical with is; this is not a constructor data-aliasing fix.
- C30-O-032: single-iterable min/max accepts callable-object keys by using the existing callback machinery; exact original and 23 focused controls passed. Four other controls exposed pre-existing case-insensitive class-name conflicts with builtins (Abs/Len), outside this fix.
