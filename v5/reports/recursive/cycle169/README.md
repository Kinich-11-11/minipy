# MiniPy 递归改进 · 第 169 轮

[下载 SB3](../../../../MiniPy_v5.4_round206_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_169_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`ba7537f271301daf835bbd7d3776c7efadab556d`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 295 | 300 |
| 运行报错 | 2 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：5 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`dde1e54c57530330caf3754537b86354c6dd631ead40dfb2abcd0000f11b7887`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=23639137a5f08de963d87684de906c7577e07090cbfeb0680081a2ce24006a5e MINIPY_CYCLE=169 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/generators.cjs patches/writeback.cjs
```

# C169 / Round 206 repair notes

R205 baseline: 295 exact of 300 frozen sources, with 2 terminal errors and 3 output mismatches. No frozen source or CPython oracle was changed.

- N-004 and O-006: retain the reflected operator's live mutable return when writing into a nested slot, and hash the original dictionary key again for the write. If that hash raises, preserve the earlier in-place list mutation and propagate the exception.
- O-035 and S-005: a standalone call with a sole starred yield-from argument captures its callable once, runs it exactly once after successful delegation, and skips it on delegation failure. A suspended augmented slice write retains the original list even if the attribute is rebound.
- O-036: dispatch to the recorded metaclass call hook and allow cooperative super().__call__ with evaluated keyword mappings, preserving aliases and evaluating each expression once.

All five originals pass in their standalone patched compiled runs, with 87 of 88 nearby paired controls matching CPython. A separate pre-existing case-sensitive constructor registration gap still differs for distinct A/a classes: R205 [7,7], candidate [7,5,7], CPython [7,5,6]. The metaclass hook now runs, but the underlying constructor misselection remains. Not included in official fresh/old counts.
