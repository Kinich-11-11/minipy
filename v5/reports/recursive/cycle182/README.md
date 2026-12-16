# MiniPy 递归改进 · 第 182 轮

[下载 SB3](../../../../MiniPy_v5.4_round219_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_182_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`bfde997ee82c59b94e4fd7ae6cd7b9b964245fd2`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 289 | 300 |
| 运行报错 | 8 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：11 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`11c5ed316528a9b6d058346ba03955ed24bd139d597b2d48c0811a2a959d9005`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=24dbfacd2c7e3e116c37a529184340787c16c6489aa40173b0e4cd94b8e95aee MINIPY_CYCLE=182 node build.cjs BASE.sb3 OUT.sb3 patches/bytes.cjs patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs
```

# C182 / Round 219 repair notes

R218 baseline: 289/300 exact, eight terminal errors and three output mismatches. No frozen program or expected output changed.

- G044/O004/O013: set augmented fallback can rebind to a reflected result without mutating the old set; explicit set.issubset reads actual subtype elements; a property in-place operation passes the returned mutable object to the setter by reference.
- O005/O040: deletion coerces custom slice boundaries against the captured list; explicit tuple.index reads native subtype storage, while sorted still obeys ordinary subtype iteration.
- O023/S003: a generator expression assignment publishes the intended module cell without changing unrelated caller locals; native yield-from forwards sent mutable objects by reference through descriptor storage.
- O024/S008: a saved real range call preserves typed index conversion; class-header metaclass registration distinguishes custom Type from built-in type so deferred reads see replaced static methods.
- O043/O047: reversed uses actual class slot resolution without instance shadow; bytes consumes and coerces an iterator one element at a time and stops at the first bad value, leaving later elements available.

Isolated compiled runs matched 11/11 untouched originals and 180/181 scoped paired controls; the remaining class hasattr callback discrepancy is pre-existing. An unrelated ordinary custom __getattribute__ probe remains unchanged and was not counted as passing.
