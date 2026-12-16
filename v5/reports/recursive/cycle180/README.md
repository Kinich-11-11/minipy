# MiniPy 递归改进 · 第 180 轮

[下载 SB3](../../../../MiniPy_v5.4_round217_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_180_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`733e6dc5da461d6cc12494610f476401ab82993b`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 283 | 300 |
| 运行报错 | 15 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：17 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`5fd8faa1c13ada73186d6a1ebfda9b29f88b25072dcd008384b57e1029a1aa80`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=7c7c0bbf7b40df464165cd2d69aba3aea5bf87113892ce8d94dc0005dd8107ea MINIPY_CYCLE=180 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/iteration.cjs patches/match.cjs patches/native.cjs patches/numeric.cjs
```

# C180 / Round 217 repair notes

R216 baseline: 283/300 exact, 15 terminal errors and two output mismatches. Frozen original source and expected output unchanged.

- G001/G030: generator expressions over native dict/dict.keys defer value reads; default reversal of a dict subclass uses real backing keys without invoking indexed lookup.
- G043/O041/O043/O050: native set difference recognizes subtype backing after operator priority, and genuine dict union, set.isdisjoint, and dict.popitem preserve actual storage, callback order and references.
- O002/O033/O049: class hash can bind a real metaclass descriptor; retained dict.update preserves errors from a mapping keys descriptor including explicit cause; unbound native list.sort binds the concrete list and evaluated arguments.
- O005/O042: issubclass consults the actual metaclass predicate inside a guard, and explicit tuple membership reads native backing rather than subtype iteration.
- O008/O009/O047: class operands honor actual metaclass negation and str formatting conversion; scoped inherited complex construction and explicit complex.__abs__ keep native behavior distinct from ordinary subtype override.
- O044/O045/O048: explicit native string find, list assignment, and bytes join preserve captured receiver/backing and skip subtype overrides where CPython does.

All 17 untouched originals and 190/192 paired controls matched in isolated compiled TurboWarp. The two remaining paired hash callback cases (set lookup and dict.fromkeys) are unchanged limitations, not official sample failures. Separate unchanged exploratory issues include a bare frozenset type-name gap, a same-name tuple class binding gap, and the broader chr() input limit; none were counted as passing.
