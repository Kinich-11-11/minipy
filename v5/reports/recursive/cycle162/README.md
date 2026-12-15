# MiniPy 递归改进 · 第 162 轮

[下载 SB3](../../../../MiniPy_v5.4_round199_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_162_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`60d58d519b34da5d3f2ea8c9f81d685dc2b80de6`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 283 | 300 |
| 运行报错 | 13 | 0 |
| 输出不同 | 3 | 0 |
| 预算内未完成 | 1 | 0 |

从未通过到逐行一致：17 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`852290fefdda204dc8d00a3a8a3811df2c645080ec57cd605e3b57fe952b88f6`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=d83f35f6f4d60f333882c27a450bb92b9a49b4610ea1a04122d1d03fe2e77e26 MINIPY_CYCLE=162 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/classscope.cjs patches/containers.cjs patches/generators.cjs patches/properties.cjs patches/unwind.cjs
```

## Advanced interactions fixed in the frozen corpus

- G-004 and O-012/013/015/017/020/035: built-in descriptors using native payloads and live receiver references. Direct list concatenation/representation and tuple item access bypass overrides, saved dict get/delete methods keep their bound dictionaries, and format descriptor binding preserves the string receiver. Calls to the native dict setter through fromkeys retain one live default shared across yielded keys.
- O-004/007/010/038: special methods resolve descriptor-produced callables and validate the returned iterator. The previously incomplete case no longer falls into unbounded indexing after an invalid iterator result. Runtime property getter decorators copy the correct existing setter/deleter; super uses the cloned descriptor.
- O-018/019: dict.copy follows the mapping protocol when a dict subtype replaces iteration. Set union seeds its result from prehashed storage and consumes subsequent generator members without redundant hashing.
- S-007 and V-048: an augmented index target survives generator suspension as a captured receiver, index and value; a callable-object map return preserves the alias through upstream generator close.
- S-014: method default evaluation can use earlier class names without making them visible to the ordinary function body. A bound default retains its original list after class rebinding; legacy alias tracking no longer shadows the new class value.
- O-033: failed equality during indexed dict insertion must not commit a new entry; the enclosing context manager can still suppress the original exception.

Independent diagnostic probes that differed before and after are not counted as official repairs (e.g. unrelated nested-class/default-expression limitations and adjacent dict key-comparison metadata).
