# MiniPy 递归改进 · 第 187 轮

[下载 SB3](../../../../MiniPy_v5.4_round224_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_187_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`b4554257f2743680407d97ec4fcb0ea9b1542042`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 289 | 300 |
| 运行报错 | 10 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：11 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`3f3ac06606fe0bfde78f29baa72a191f289455d09c30c1eddad0c4d6133eac87`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=9688cb601b3679d08f3af84988dc30f333c1727326561f8f8353d33cfb94a452 MINIPY_CYCLE=187 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/descriptors.cjs patches/generators.cjs patches/iteration.cjs patches/unwind.cjs
```

# C187 / Round 224 repair notes

R223 baseline: 289/300 exact; ten terminal errors and one output mismatch. No frozen program or oracle changed.

- G022/G049: reflected set xor can rebind the target without mutating the old alias; native dict.__iter__ selects actual backing despite an ordinary subtype override.
- O023/V005: starred attribute loop targets invoke the actual setter; special deletion ignores an instance shadow and cooperative super reaches the descriptor once.
- O038/V018/V033: legacy iteration uses actual type slots, nested unpack handles bounded pulls and preserves prior commits and original errors, and ordinary subscription evaluates its key in the caller before invoking the method.
- O050: class subscription consults actual metaclass priority and otherwise binds inherited __class_getitem__ to the real subclass, preserving typed values through keyword expansion.
- O002/O026/O048: scoped manually driven async support for generator-backed return-await, immediately completing async context entry/exit, and leading async-for list comprehensions with immediately completing next hooks. This does not provide an event loop or generally suspending context or iterator hooks.

Isolated compiled runs matched all 11 untouched originals and 183/185 scoped paired checks. Existing differences in companion paths (including separately observed ordinary iteration and a pre-assignment local-scope boundary) were not credited. Additional unsupported exploratory forms were kept separate.
