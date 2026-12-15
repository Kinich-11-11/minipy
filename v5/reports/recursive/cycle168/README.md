# MiniPy 递归改进 · 第 168 轮

[下载 SB3](../../../../MiniPy_v5.4_round205_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_168_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`814c6de44d5797bc88279584d027129352e27b9b`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 292 | 300 |
| 运行报错 | 3 | 0 |
| 输出不同 | 5 | 0 |

从未通过到逐行一致：8 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`23639137a5f08de963d87684de906c7577e07090cbfeb0680081a2ce24006a5e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=91ccea44ffb09adb76dc79142476f2225f4fa8b2b2e8229088fc6ca330e69166 MINIPY_CYCLE=168 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/generators.cjs patches/hash.cjs patches/iteration.cjs patches/writeback.cjs
```

# C168 / Round 205 repair notes

The R204 baseline passed 292 of 300 frozen sources; 3 raised errors and 5 printed different output. No original program or CPython oracle was changed.

- G-004: discard failed delegation state before a caught error resumes at a different yield-from expression; all enclosing finally blocks still run in order.
- O-002/O-010: dictionary union compares the native object-key collision once, keeps the left key identity, and preserves packed mutable values through default and equality callback writeback.
- O-012/O-034: native reverse materialization performs the late length-hint call without changing the existing reverse bound; sorted over a legacy sequence obtains its length before fetching items and retains live row references.
- O-021/O-027: a nested in-place operation can store None; item assignment mutates the evaluated list, not a new attribute value installed by an index callback.
- O-050: built-in sorted accepts expanded keyword mappings after evaluating key exactly once; user definitions with the same spelling still take their normal call path.

Standalone patched runs verified all eight originals and 131 paired controls. A separate dictionary-display collision probe produced the same mismatch before and after the patch and is not counted as passing or as a new regression.
