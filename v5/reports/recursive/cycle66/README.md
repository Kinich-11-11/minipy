# MiniPy 递归改进 · 第 66 轮

[下载 SB3](../../../../MiniPy_v5.4_round103_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_66_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`153b66d1e221e6c63390a4040e392fceb570d564`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 297 | 300 |
| 运行报错 | 3 | 0 |

从未通过到逐行一致：3 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`25515cf4daaab3f704214355c679223d09896ce74c02c291cd0e45df9402fea2`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=210ca1754f896538f09c412fa55a4975f054f1e106574f2348633a835bf50a83 MINIPY_CYCLE=66 node build.cjs BASE.sb3 OUT.sb3 patches/contains_truth.cjs patches/method_duplicate_kw.cjs patches/super_decorated_classmethod.cjs
```

C66-O-002: the observed __contains__ and truth conversion were already correct. Stop string-source generator loops when any/all/next reports a terminal result, rather than running surplus callbacks. Original and 112 focused checks passed. No general truth protocol changes.
C66-O-024: do not count the / marker as a parameter when rejecting duplicate positional/keyword binding. Reject before function body side effects, preserving a positional-only name's allowance in **kwargs. Original and 106 controls passed. No change to other argument expansion, implicit receiver or error wording.
C66-O-040: choose the latest declared row for method kind, matching the actual invocation; this restores decorated classmethod dispatch through super and the dynamic class. Original and 96 focused checks passed.
All isolated builds repeated byte-identically.
