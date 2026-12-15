# MiniPy 递归改进 · 第 161 轮

[下载 SB3](../../../../MiniPy_v5.4_round198_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_161_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`9bd7abbd8ab4fd674451c8e7cc893f3b98ad3b24`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 289 | 300 |
| 运行报错 | 8 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：11 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`d83f35f6f4d60f333882c27a450bb92b9a49b4610ea1a04122d1d03fe2e77e26`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=9cd93b49f433f80db62b61669d98f8e1c941441963d96c7e5df99dbf6cb1e339 MINIPY_CYCLE=161 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/generators.cjs patches/numeric.cjs patches/properties.cjs patches/unwind.cjs
```

## Advanced interactions fixed in the frozen corpus

- C161-N-028 and O-010: calls on a dynamically computed class value honor inherited or newly rebound static methods. The existing Latin-1 `chr` route reads an integer subtype's stored value rather than invoking an override of `__index__`; ordinary truth testing still honors `__bool__`.
- C161-O-002/007/008/050: explicit native descriptors distinguish exact builtin operations from subclass overrides. Float conversion reads native storage, string concatenation returns exact str, builtin set intersection preserves the native choice of equal member identity, and explicit `dict.pop` updates existing views without invoking a subclass deletion override.
- C161-O-039 and P-041: named or attribute native set augmented intersection exposes the actual receiver to reflected code and keeps mutations preceding an error without assignment writeback; saved or direct `super().__setattr__` honors the resolved ancestor operation, and destructuring stops after the first failing store.
- C161-S-003: a returned, dictionary-contained mutable object keeps its identity through generator cleanup and delegation.
- C161-O-041 and V-041: implicit context management resolves special methods on the type, binds exit before entering, and retains the original exception during suppression truth testing.

The focused pairings were checked separately from the 100 sampled old regressions. Unsupported explicit builtin `object` inheritance and two independent set-in-container storage controls reproduced unchanged on the pinned baseline and were not counted as fixes.
