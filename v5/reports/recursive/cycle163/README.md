# MiniPy 递归改进 · 第 163 轮

[下载 SB3](../../../../MiniPy_v5.4_round200_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_163_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`cd2aeb2ca4d68640640e92b7ad5bfec7494d0871`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 289 | 300 |
| 运行报错 | 7 | 0 |
| 输出不同 | 4 | 0 |

从未通过到逐行一致：11 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`986bbfeddef89c8b9ce34a85b7891b2be02eca63aa2b0d97b53bc95a653bc990`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=852290fefdda204dc8d00a3a8a3811df2c645080ec57cd605e3b57fe952b88f6 MINIPY_CYCLE=163 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/format.cjs patches/generators.cjs patches/match.cjs patches/properties.cjs
```

## Advanced feature combinations

- G-004/O-002/O-025: native dict access via cooperative super uses the resolved calling frame even during nested actual evaluation; saved native membership keeps the dictionary it was bound to; invalid keyword packs are rejected after their expressions run.
- O-012/O-015/O-020: retain the evaluated augmented target across re-entrant indexing and bind reflected operations to the actual operand. Keep operand mutation distinct from replacement and do not overwrite unrelated rebound container slots.
- O-040/S-023: cooperative super deletion runs the resolved data descriptor without repeating the override. A saved classmethod keeps its original implementation and subclass while reading current subclass data.
- P-011: mapping patterns evaluate keys and collect value candidates before comparison callbacks, retaining live mutable references and constructing rest only after comparisons.
- O-047: built-in format binds type-level descriptors and propagates their original errors, including through generator finally.
- P-030: a saved close callable keeps its original generator and runs the existing cleanup path before leaving the surrounding context.

Two fresh baseline JavaScript heap failures were confirmed as exact in isolated workers on the same base archive, retained as separate evidence, and not counted as semantic repairs.

The combined candidate had 55 V8 host exits on first execution and 16 on the standard retry. All 16 then passed with the same archive and frozen inputs at 1536 MiB; old samples all passed on the same build at 1536 MiB, three workers, 100 actual executions. Raw host evidence was retained.
