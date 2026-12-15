# MiniPy 递归改进 · 第 152 轮

[下载 SB3](../../../../MiniPy_v5.4_round189_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_152_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`b8d530c0600453dbe6816b520ca645e50737687b`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 283 | 300 |
| 运行报错 | 10 | 0 |
| 输出不同 | 7 | 0 |

从未通过到逐行一致：17 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`53d087e912501c52ac794dd0b461d6f243aad489ce582d0f56b799c3445d82f2`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=be2865147f665016b315b4322458b7c3b317bfa40fddccfe542c1a72d64205cd MINIPY_CYCLE=152 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/format.cjs patches/generators.cjs patches/numeric.cjs patches/properties.cjs
```

### 高级特性组合测试

首测 283 例通过、10 例报错、7 例输出不一致，没有限时未完成项。所有测试继续使用原始程序和独立 CPython 输出。

- **调用与对象引用：**保存 `dict.pop`、`dict.setdefault`、`list.reverse`、`set.add` 等原生绑定方法时正确保留接收对象；补足绑定的 `list.count`、`list.index` 在若干星号实参组合中的行为。
- **闭包与求值顺序：**解析嵌套 lambda 默认值时不覆盖外层参数表；字典 `get`／`setdefault` 仍求值默认表达式，并在求值后查询已捕获的字典。
- **容器与迭代：**保留字典子类反向并集优先级、更新前的接收对象和键的哈希回调；字典视图生成器按需推进，计算表达式的 `list.extend` 不用过期快照覆盖回调追加的元素。
- **比较、哈希与异常：**嵌套元组先判断相等，再比较首个不同元素；支持已覆盖类型的 `hash` 回调和 `-1` 结果归一化；隐式 `repr`／`str` 返回错误类型时抛出 `TypeError`，保留生成器清理行为。

专项对照仍记录了原有的自定义元组键排序和某些直接星号参数边界。这不代表对所有 Python 调用形式的覆盖。
