# MiniPy 递归改进 · 第 69 轮

[下载 SB3](../../../../MiniPy_v5.4_round106_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_69_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`19c98cb675dd5050143303506b1b994335f95f70`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 294 | 300 |
| 运行报错 | 5 | 0 |
| 预算内未完成 | 1 | 0 |

从未通过到逐行一致：6 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`4b0a89bb71ff6441b575f8ac95c8f7ff88ac82b48fa4a594b94bd34899912fae`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=2b3eb8e8169849adfa5ddfb74ee48d48656d1544c123ee1d373bb86f4d742622 MINIPY_CYCLE=69 node build.cjs BASE.sb3 OUT.sb3 patches/class_decorator_descriptor.cjs patches/super_extend_cursor.cjs
```

C69-O-006..010: retain valid objects returned by method decorators as attributes and route descriptor lookup and super binding through the ordinary protocol. Stacked decorators receive the correct intermediate value, overrides still shadow, and saved results retain their receivers. Five originals and 83 focused controls passed.
C69-O-020: preserve the caller argument scanning state across synthetic generator-expression registration. The old scanner repeatedly restarted the same argument, explaining why no result arrived at the 65-second baseline limit. The unchanged program completed in 185 ms on an isolated candidate and 36 ms on a repeat; 71 focused controls passed (26 paired, 45 candidate-only where the baseline could hang). No timeout change and no rewrite of super, extend or general multi-for expressions.
Isolated builds repeated byte-identically. O020 is counted as one previously incomplete original, not an initial semantic error.
