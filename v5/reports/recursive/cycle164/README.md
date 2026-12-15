# MiniPy 递归改进 · 第 164 轮

[下载 SB3](../../../../MiniPy_v5.4_round201_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_164_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`8ed4e21abe3b70b237a4d165c81d83c454c68219`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 290 | 300 |
| 运行报错 | 5 | 0 |
| 输出不同 | 5 | 0 |

从未通过到逐行一致：10 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`08650cc1a2074f66599bf1885c9c924f868a551f1febb6a038a0ac6df3df7552`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=986bbfeddef89c8b9ce34a85b7891b2be02eca63aa2b0d97b53bc95a653bc990 MINIPY_CYCLE=164 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/generators.cjs patches/genexpr.cjs patches/numeric.cjs patches/properties.cjs
```

## Advanced feature combinations

- N-024: complete the lexical extent check before invoking a numeric attribute receiver; a side-effectful complex conversion is not run for an incomplete enclosing predicate and then again for its left operand.
- P-008: lower multiple generator-expression clauses to nested lazy loops using the retained outer iterator and lexical cells. Later sources are evaluated on demand; only the outer source is evaluated eagerly. Verified support is for the tested shape with a single-name outer target, not all comprehensions.
- O-014/O-016/O-039: delegate send follows the retained iterator's inherited method. A missing send and exceptions unwind through the parent generator. Saved next retains the original iterator, and mutable delegated results retain their actual objects.
- O-022/O-030: explicitly invoked int subtraction and string percent formatting select native payloads without entering subtype overrides. Typed integer storage preserves exact signed digits at the checked conversion boundary, and formatting reloads later retained operands only when their fields are used.
- O-023/O-026: native set XOR passes the retained operand to reflected code and does not overwrite a rebound parent slot. Explicit or computed discard retains the receiver and hashes the key just once.
- O-034: deleting a locally declared class property retires local accessor rows without dropping an inherited property or invalidating previously saved bound callables.
