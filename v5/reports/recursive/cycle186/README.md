# MiniPy 递归改进 · 第 186 轮

[下载 SB3](../../../../MiniPy_v5.4_round223_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_186_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`42a731541196144f68a238936441f83bb1910526`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 293 | 300 |
| 运行报错 | 4 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：7 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`9688cb601b3679d08f3af84988dc30f333c1727326561f8f8353d33cfb94a452`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=aca0d6837a010358a7b02a533a9825e39307e2f78001fa50b8b254a10169d791 MINIPY_CYCLE=186 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/native.cjs patches/unwind.cjs
```

# C186 / Round 223 repair notes

R222 baseline: 293/300 exact, four terminal and three output mismatches. Source and expectations unchanged.

- O012/O013/O018: tuple-key callback side effects are visible through the canonical stored value after list slice assignment; genuine set union reads actual subtype storage; reflected dict union passes the original dictionary to a captured setdefault.
- O031/O039: bytes.count and native byte iteration use actual byte payload without routing through subclass indexing. A native list-subtype slice reads live backing after the step callback.
- S018/V025: class options reach actual metaclass/type construction in order, running descriptor naming before inherited initialization. Class-suite try/finally writes to actual class storage and preserves global versus inherited-name lookup.

All 7 unchanged originals and 111/112 paired controls matched in isolated compiled runs. The remaining qualified inherited zero-argument method diagnostic reproduces the pinned pre-existing error. Extra incomplete byte iteration diagnostics are tracked separately and not counted in the official baseline.
