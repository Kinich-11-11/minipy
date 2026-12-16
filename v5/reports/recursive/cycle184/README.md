# MiniPy 递归改进 · 第 184 轮

[下载 SB3](../../../../MiniPy_v5.4_round221_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_184_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`2b2bfa8a44e83039e90ea1d2fb36dad97d201eda`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 284 | 300 |
| 运行报错 | 14 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：16 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`774958d29b5719c9120359ca77d90a5e91abd2ee6a9092b4441d92a043618c2c`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=bc79a8fd2a6f1f1a3424ab0d972c2695602d37c3a7bc8ad9fcf9f7d5f4bfc063 MINIPY_CYCLE=184 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C184 / Round 221 repair notes

R220 baseline: 284/300 exact; 14 terminal errors and two output mismatches. The frozen programs and CPython expectations remain unchanged.

- G025/O033: explicit native list copy shares inner references while virtual spread still uses the subtype iterator. Set intersection respects native backing and reflected operator priority.
- O003/O007/O031: an explicit ancestor slot can coexist with an overriding property; native string formatting and zfill preserve override boundaries; a saved bytes.hex uses actual bytes rather than virtual iteration.
- G028/O015/S031/S042: recursive generator calls receive their own keyword dictionaries; staticmethod retains class callables; min invokes the selected closure; metaclass initialization follows descriptor naming with actual namespace identity.
- N024/P016: lazy starred targets preserve unpacking and short circuit; with-bound lexical names are isolated from same-named caller bindings.
- O028/S001/S033: suspended assignments retain their own cell, receiver, and source order; a finally-suite yielded append resumes before its original return completes.
- O039/S040: generator handler bindings clear their closure cells without deleting saved aliases; with-subscript binding calls the true setter and retains suppression/cleanup behavior.

Isolated compilation matched all 16 untouched originals and 189/189 scoped paired controls. Previously unsupported parenthesized with-target and inline dotted target cases, and a separate bound bytes.decode form, were tracked separately and not counted as passing.
