# MiniPy 递归改进 · 第 64 轮

[下载 SB3](../../../../MiniPy_v5.4_round101_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_64_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`aa61c02d67e39c9af2a8aad4b4a9f3b857969b63`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 286 | 300 |
| 运行报错 | 14 | 0 |

从未通过到逐行一致：14 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`2f89ca2fc84cba20fb3810bae6f0fe2a2d5e0624b8807a5881476b71d0674411`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=b81da24651c211c76a3d0e5627e735a5224eb4eeb54cc4bad875e7a2ee514aad MINIPY_CYCLE=64 node build.cjs BASE.sb3 OUT.sb3 patches/floor_inplace.cjs patches/index_protocol.cjs patches/list_reverse_len.cjs patches/tuple_subclass.cjs
```

C64-O-001..005: register the tuple subclass base when requested. Backed instances keep their identities and reuse tuple iteration, comparison, slicing and compatible dictionary key lookup. Five originals plus 94 focused controls passed. Explicit tuple.__new__ and an overriding __init__ that skips the base initializer are outside coverage.
C64-O-006/007/009: route object integer conversion through __index__ for hex/oct/bin, chr, and list.insert (direct and saved). Three originals and 127/131 focused passed. Four already-failing unrelated receiver reference/rebinding probes persist. chr retains its existing Latin-1 bound.
C64-O-021/023: honor __ifloordiv__ on object //= before normal fallback on absence or NotImplemented, and preserve supported receiver/writeback boundaries. Both originals and 104 focused passed. Ordinary // is unchanged.
C64-O-036/037/038/040: list/tuple constructors call __len__ at the right point for supported iterables; list reverse iteration has an independent live cursor, and truthiness via __len__ uses canonical booleans. Four originals plus 92 focused passed. General __length_hint__ and reverse tuple/string/dict changes are outside scope.
All isolated builds repeated byte-identically.
