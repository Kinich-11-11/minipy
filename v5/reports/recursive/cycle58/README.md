# MiniPy 递归改进 · 第 58 轮

[下载 SB3](../../../../MiniPy_v5.4_round95_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_58_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`438960a942103bc5aefee6bc68a8d8c572caf0c3`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 7 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`5b5ab3cb15cc5f26688de4c0157ba15ebe6d87ed0a4ad2baad115160cda1dde5`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=5fd726b6f7315ccfc8fac82fe68fa0dd4af9ab49ecff33a78909d4e6064495c8 MINIPY_CYCLE=58 node build.cjs BASE.sb3 OUT.sb3 patches/descriptor_dynamic_owner.cjs patches/dict_union_refs.cjs patches/inplace_and.cjs patches/partial_subscript_extend.cjs
```

C58-O-004: list += on an existing list returned by a custom getter consumes a generator incrementally. An exception preserves elements appended before it without calling the setter. Original and 76/81 focused passed; five pre-existing global-list reference losses in generator-return paths remain.
C58-O-011: route eligible short class attribute reads through descriptor class lookup with the dynamic owner. Original and 76/78 focused passed; two existing aliased class list/dict writeback cases remain. Instance/data-descriptor precedence is unchanged.
C58-O-022/023/025: dict | preserves shallow value references while producing a new mapping. |= uses existing incremental update on the captured mapping, handles pair streams, preserves aliases and the prefix before an invalid entry. Three originals and 104 focused passed.
C58-O-047/049: object &= invokes __iand__ first, then the usual binary fallback as appropriate, and writes to the original slot. Two originals and 102 focused passed. Ordinary & and dictionary views were not changed.
All isolated builds repeated byte-identically.
