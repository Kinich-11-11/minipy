# MiniPy 递归改进 · 第 63 轮

[下载 SB3](../../../../MiniPy_v5.4_round100_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_63_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`275820b32fda6ab28a5ec23dbe4d26858d646fd3`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 285 | 300 |
| 运行报错 | 15 | 0 |

从未通过到逐行一致：15 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`b81da24651c211c76a3d0e5627e735a5224eb4eeb54cc4bad875e7a2ee514aad`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=d5bca3a06ba31258f517ca55a78a47886750a4dc327aa2733e445e335c6e4285 MINIPY_CYCLE=63 node build.cjs BASE.sb3 OUT.sb3 patches/descriptor_callable.cjs patches/int_subclass.cjs patches/map_live_return.cjs patches/str_subclass.cjs
```

C63-O-006..010: add a scoped native str base adapter with a retained backing payload, common methods, slicing and repr, while selected objects keep subtype identity. Five originals and 73 focused passed. Not a full str implementation: custom __new__, general string operations and equivalent mixed dict keys are not asserted.
C63-O-021..025: add a scoped int base adapter, numeric projection and compatible ordinary numeric lookup for mixed dictionary keys while retaining first-inserted key identity. Five originals and 82 focused passed. Uses a backing attribute, not native immutable storage; custom __new__ and full big integers are not asserted.
C63-O-017: map materialization stores recognized callback-returned mutable references rather than their snapshots. Original and 89/92 controls passed. Three existing global-reference or list argument forwarding cases remain.
C63-O-031..034: preserve an already-resolved descriptor and invoke __get__ once before dispatching the effective callable. Four originals and 84/87 controls passed. Existing scalar shadowing error type, native callable values and same-name class override boundaries remain. In the native callable probe the failure changes from AttributeError to TypeError; it is not counted as a pass.
All isolated builds repeated byte-identically; the integrated build also passed the structural patch audit.
