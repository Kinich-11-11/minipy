# MiniPy 递归改进 · 第 01 轮

[下载 SB3](../../../../MiniPy_v5.4_round38_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_01_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`6c38ac7ba0b8f0fc41903f08f2045c771f292071`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 287 | 300 |
| 运行报错 | 13 | 0 |

从未通过到逐行一致：13 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：120/120 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`86a951ac51b4aa595967545c0e8e7b60e97b585e69a19b0fc7b8896def33a2ce`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=0ea9720ac494ab95833540eb03b982496540bc41e21d3ac19b7313e11c5aefdb MINIPY_CYCLE=01 node build.cjs BASE.sb3 OUT.sb3 patches/attrib-namespace.cjs patches/attrib.cjs patches/bound-sequence.cjs patches/dict-callback-frame.cjs patches/dict-receiver.cjs patches/nested-generator.cjs patches/object-int.cjs patches/object-items.cjs patches/object-super.cjs patches/set-iterable-fixed.cjs
```

## 解释器修复

- 无参 `super()` 从方法定义类之后继续查找，避免继承拷贝重复执行一层方法（O007、O045）。
- 保留字典查找发生自定义键比较时的调用状态，链式只读 `.get()` 使用当前接收者，不把嵌套调用的字典写回外层（O014、O050）。
- 对象下标与切片赋值、删除调用对应特殊方法，保留可变参数的引用（O024、O039）。
- 补全 `getattr()` 的委托查找；删除实例属性时同步实例命名空间（O023、O041）。
- `int(obj)` 正确调用 `__int__` 并在合适时回退 `__index__`（O049）。
- `set.update()` 消费普通和自定义迭代器，并支持多个参数（O027）。
- 从表达式取得绑定的列表搜索方法后，可作为 `max/min/sorted` 的键函数（S027）。
- 嵌套生成器保留外层推导式的变量绑定（P028、V022、O050）。

### 验证范围

每组均验证原程序和独立边界探针。探针不是新增原程序的通过数。部分额外探针仍有基线已有的限制，包括普通函数读取全局变量时被推导式变量遮蔽、集合别名写回，以及 `print()` 后一参数改变字典时前一参数的显示时机。没有声明这些问题已解决。

首版候选的 300 个新程序通过，但两个旧例（G-L12-124、G-L12-158）出现回退，故未发布。修正集合更新的接收者引用后，最终构建重新验证全部 300 个新例及 120 个旧例。
