# MiniPy 递归改进 · 第 38 轮

[下载 SB3](../../../../MiniPy_v5.4_round75_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_38_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`393aaeaee52fdb1f0f69801c02eafc2569d438c6`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 299 | 300 |
| 运行报错 | 1 | 0 |

从未通过到逐行一致：1 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`c0387c0fdfc0e4a35ab84636c101509a8b15a2ab9bdfa751752591c349a5647c`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=dd5960873218b63cf3456184bd6e8da15464b56d4832239b62a16f9d0b13e1ea MINIPY_CYCLE=38 node build.cjs BASE.sb3 OUT.sb3 patches/generator_method_state.cjs
```

- C38-O-046: a generator expression with a single for, flat name unpacking, and at most one filter now unpacks and filters on demand instead of prematurely exhausting its source method. The original preserves upstream state across first match and resume and emits 2 7 [3] 4. Original plus 24 focused controls passed (11/25 to 25/25), two independent builds matched. Nested targets and multiple for clauses are outside this fix.
