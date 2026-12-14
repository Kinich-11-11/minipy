# MiniPy 递归改进 · 第 47 轮

[下载 SB3](../../../../MiniPy_v5.4_round84_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_47_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`d6935c452bc1f029881fa5f7b3db854ed3d157b2`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 298 | 300 |
| 运行报错 | 2 | 0 |

从未通过到逐行一致：2 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`d1046e7f0f35e8934909de9a3b171c6a57ff77732978676bb58a2e8b46a2ad2b`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=4a4e52ae1e01ba18962f1a7332e874b0448b582b8826aa7e3bb2341b2da20ae9 MINIPY_CYCLE=47 node build.cjs BASE.sb3 OUT.sb3 patches/live_mro.cjs
```

### Live method lookup and saved bound methods (C47-O-041, C47-O-042)

A saved bound method keeps its original function. A later super() lookup inside that function now checks the live slots of parent classes, including runtime method replacements. Deleting a class method retires its effective name and flattened inherited entries without destroying the original function and lexical owner required by saved bound methods. Both unchanged originals pass. This is not a general descriptor or namespace rewrite.

Beyond the official suite, 49 of 56 focused controls pass. Seven remain outside verified support: two retain their prior errors, and five calls through a saved super proxy with nested argument evaluation now report missing self instead of the prior incorrect output. None of these seven were counted as a fix. Saving the bound proxy member before invoking it passed the tested nested controls.
