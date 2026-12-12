# MiniPy 递归改进 · 第 02 轮

[下载 SB3](../../../../MiniPy_v5.4_round39_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_02_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`291bbeacb9502619a137d9dcab3672625a79d6d3`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 275 | 300 |
| 运行报错 | 25 | 0 |

从未通过到逐行一致：25 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：169/169 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`ac4d0834406ff25a815f5356cff90e2927b7d12f7f68da024e541ea62feeaf43`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=86a951ac51b4aa595967545c0e8e7b60e97b585e69a19b0fc7b8896def33a2ce MINIPY_CYCLE=02 node build.cjs BASE.sb3 OUT.sb3 patches/chained-intrinsic.cjs patches/finally-loop.cjs patches/finally-return.cjs patches/index-unpacking-chain.cjs patches/index-unpacking.cjs patches/join-iterable.cjs patches/lambda-tuple.cjs patches/list-copy.cjs patches/nested-self-class.cjs patches/nested-self-contains.cjs patches/nested-self-enumerate.cjs patches/nested-self-stash.cjs patches/numeric-dispatch.cjs patches/sequence-equality.cjs patches/set-list-equality.cjs patches/string-predicate-descriptor.cjs
```

## 解释器修复

- 链式调用能调用返回的内建函数；补齐 `str.isalpha` 等字符判定描述符，以及 `str.join` 的自定义迭代器支持。
- 集合引用写入字典和列表时保留类型；容器内比较采用元素语义，自定义 `__eq__` 可参与序列比较、查找及删除。
- 补齐 `abs`、`divmod` 及反向派发，并保护嵌套实参的分隔位置和求值结果。
- 修复链式下标与切片边界、对象的解包写回和属性 setter。
- 修复嵌套调用中的 `self` 与回调作用域保护，以及 `enumerate` 的裸生成器解包目标解析。
- 修复 `finally` 中返回、异常与循环边界状态。
- 修复无括号的 lambda 元组返回和列表浅拷贝的外层引用身份。

### 验证范围

`RUN` 验证使用原始代码与预期输出；旧版控件集含上轮全部 13 个曾修复的原例。独立探针不计入 300 个新原例。在原引擎已有的多目标生成器延迟求值、集合别名同步、嵌套字典成员比较、直接返回内建名等边界没有声称完整兼容。

额外验收发现，较早候选在共用结束位置的嵌套 finally 中可能卡住，因此未发布。最终版缩小修复范围，并把两个模块级和函数级回归用例纳入整包复测。
