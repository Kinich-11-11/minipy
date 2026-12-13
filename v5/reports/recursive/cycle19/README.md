# MiniPy 递归改进 · 第 19 轮

[下载 SB3](../../../../MiniPy_v5.4_round56_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_19_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`64a3714a14d33e2adf11d3bc3df44ae655f3e6e6`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 297 | 300 |
| 运行报错 | 3 | 0 |

从未通过到逐行一致：3 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`2ba9900b1c9726812cf5ffa11bc0e5fbd9d340899de2548dd153d31038012cc1`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=900c16c4d1ce76d697385957f8b78655e6457e6bf5dc3b343e6df885db1a476d MINIPY_CYCLE=19 node build.cjs BASE.sb3 OUT.sb3 patches/o020_class_decorator.cjs patches/o050_unpack_user_arg.cjs patches/o_sorted_iterable.cjs
```

- C19-O-020：类作为函数装饰器时，沿用类构造路径传入被装饰对象，保持装饰器叠加顺序与异常传播。
- C19-O-022：sorted() 在默认及 key/reverse 入口统一使用自定义对象迭代协议，包括 dict 子类、用户 __iter__ 和下标回退。
- C19-O-050：正确识别裸生成器实参中的解包逗号；支持有限列表上单层扁平解包的惰性消费。更复杂的源、目标或多个 for 子句仍可能落入原先的提前求值分支。
- 三项均使用冻结原例和独立 CPython 对照验证，未修改原程序或预期输出。
