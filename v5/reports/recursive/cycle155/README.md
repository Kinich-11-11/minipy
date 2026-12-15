# MiniPy 递归改进 · 第 155 轮

[下载 SB3](../../../../MiniPy_v5.4_round192_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_155_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`428e1c3033b1643ef87d18043eb8faa131d07e84`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 285 | 300 |
| 运行报错 | 13 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：15 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`80628edf7f723eb7b8c6e9e15a2819a2fb11b22f02977a23aa7178ebbcda17c1`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=d0b19ae7114f655f44a26f730f80774c23420f7c85190e49bd7fc120f24baa33 MINIPY_CYCLE=155 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/generators.cjs patches/match.cjs patches/numeric.cjs patches/properties.cjs
```

### 高级特性组合测试

首测 285 例通过、13 例报错、2 例输出不一致，无限时未完成项。使用冻结原程序和独立 CPython 标准输出。

- **下标与解包：**修复下标 `@=`／`//=` 的解析与写回，保留自定义索引在读写时各自的求值顺序；迭代解包可以写入下标或属性目标，写入失败时保留此前可见的操作和异常。
- **迭代和生成器：**支持本轮覆盖的嵌套发送值解包；生成器表达式交给 `list.extend` 时，随后发生的回调异常不会丢掉已追加的元素。展开时调用经过验证的长度提示协议。`enumerate` 捕获原迭代源，在转换 `start` 后仍能观察到该对象的修改。
- **容器与成员协议：**补足绑定的字典 `keys` 和列表／字典 `__setitem__`，以及显式调用 `list.append` 绕过子类覆盖。修复 `set.add` 对同一候选值重复哈希、成员判断忽略严格子类反向相等方法的问题。
- **结构匹配：**行内 `case` 支持 body 中的 `lambda`，不把 lambda 或守卫中 `:=` 的冒号当成分隔符。

部分专项测试曾因宿主堆上限中断，必要用例已在适当配置下重跑；未完成的宿主记录不计入通过数或语义失败。首轮补丁结构审计发现两个相邻插入点重叠，已改用不重叠的插入点，并保持原用例与预期不变。
