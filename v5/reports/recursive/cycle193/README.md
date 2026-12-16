# MiniPy 递归改进 · 第 193 轮

[下载 SB3](../../../../MiniPy_v5.4_round230_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_193_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`a6ea6d7ee8ce90a0e546e637821f42d4f118d801`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 286 | 300 |
| 运行报错 | 11 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：14 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`8f05734bdbcaf3cd3a0ac620eddab387313059c8b12e0dddd060538e479d9978`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=e33da51548e5d03e5dbdf00ae326dffd96bde8f3e8e810c616095e1aca7a51a8 MINIPY_CYCLE=193 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C193 / Round 230 repair notes

R229 baseline: 286/300 exact, 11 terminal errors and 3 output mismatches. No incomplete originals. Original sources and CPython expectations stayed frozen.

- P046/V024/V050: construct a dictionary from a dictionary subtype in the positional-plus-keywords route and leave reflected union dispatch intact. Starred subscript packets use the tuple key in supported get/delete paths, including native dictionaries and a descriptor-provided receiver.
- O020/V034: a saved bytearray append preserves the actual receiver and the effects of a nested index callback, but does not commit an invalid outer value. The next slot uses the selected class descriptor rather than an instance shadow and retains returned/default mutable identities.
- O021/O038/P015: expand the sole starred argument fully before rejecting set.add arity without mutation. The metaclass super route honors custom new and returns unrelated results without running init. Case-sensitive class registration no longer treats ordinary Type as native type, so equality-quantifier callbacks have the correct formals.
- P012/P014/V032: use a live cursor for dictionary views in a generator loop. Print consumes starred generators, and a match subject can suspend for its delegated result before matching. Mixed name/subscript unpack stages RHS iteration and evaluates the subscript only once.
- V016: cache one actual bound get method per mapping pattern, then refresh on the next match.
- P013/V006: assert preserves the message type and actual reference without premature user formatting. Delegate throw lookup failure reaches the caller without unwinding the suspended parent; a real callback failure still takes its existing path.

All fourteen unchanged originals matched in isolated real compiled TurboWarp runs. Host-only interrupted checks were rerun on identical inputs before counting them.
