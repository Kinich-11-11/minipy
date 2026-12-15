# MiniPy 递归改进 · 第 157 轮

[下载 SB3](../../../../MiniPy_v5.4_round194_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_157_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`5bcc7b0135d932a4e3085503f6d30bacb6e88298`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 282 | 300 |
| 运行报错 | 15 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：18 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`c61ad5a920f34ca6ba4fcdc889b94eb9f3ec51823364d5136ffe97e5be78810b`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=d40d8e56210baf72524b49635b758e1082f5805319d255a77370999c55017ec4 MINIPY_CYCLE=157 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/format.cjs patches/generators.cjs patches/properties.cjs patches/unwind.cjs
```

### 高级特性组合测试

首测 282 例通过、15 例报错、3 例输出不一致，没有限时未完成项。

- **原生方法与继承：**补齐若干显式的 `dict`、`list`、`set` 原生方法调用，让它们读取原生容器的数据，而不是误调子类覆盖的方法；字典键视图仍能看到后续修改。字符串子类绑定的 `index` 则不经过其自定义下标。
- **迭代、解包与清理：**支持本轮覆盖的带括号星号循环目标和嵌套 `with ... as` 目标，保留生成器产出的原始对象；绑定失败会触发上下文退出。修复单行 `with` 返回 lambda 的语句识别。
- **对象引用与写回：**修复元组拼接和移位的增强写回，字典浅拷贝保留子对象但不与原字典共用最外层；不合格的解包不应覆盖先前的目标值。
- **回调与格式化：**让 `min(key=...)` 调用保存的静态方法或用户类；槽位存储的绑定方法仍用原接收对象。f-string 的格式说明中的 `!` 不再被当成转换标记。

专项对照中的既有边界单独记录，不视为已修复；没有改写本轮原程序或 CPython 预期。
