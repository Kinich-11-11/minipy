# MiniPy 递归改进 · 第 150 轮

[下载 SB3](../../../../MiniPy_v5.4_round187_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_150_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`015f0aa0a00181d40837891fa84fdaff8fb46769`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 280 | 300 |
| 运行报错 | 16 | 0 |
| 输出不同 | 4 | 0 |

从未通过到逐行一致：20 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`25356918874c485db7a86ef308380d7ce1cf7c85957cf4547ee23c08be4c98b7`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=b1d3ce2dad63de147023fbe517438307e7672791ead3d5b6ec3468e26ee0f892 MINIPY_CYCLE=150 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/format.cjs patches/generators.cjs patches/properties.cjs patches/unwind.cjs
```

### 高级特性组合测试

首测 280 个新程序通过、16 个报错、4 个输出不一致，无限时未完成项。以下是本轮涉及的语义：

- **生成器与引用：**通过字典下标使用同一个列表时，删除和增强赋值不会断开既有迭代器引用；生成器表达式按需推进序列迭代器，并保留建立时的属性容器。重复 yield 的同一个列表在星号解包后仍指向原对象。
- **生成器与异常：**保留 PEP 479 对 StopIteration 的包装原因及其值；修复跨 finally 返回可变对象、嵌套 yield from、带下标的发送值目标，以及 `max(key=…)` 提前失败时的清理顺序。
- **对象协议：**类方法生成器读到重新绑定的类属性及其正确引用；修正已支持场景的槽位访问和属性设置；保留字典下标中集合增强赋值与临时字典中描述符结果的引用。
- **解析与格式化：**修复单行 `except` 中 lambda 的冒号识别；f-string 先求主表达式，再求动态格式说明符，并按顺序转换和格式化。

第一版合并构建通过 297/300。新槽位检查误拦截了异常已挂起时的内部元数据写入，导致 3 例拿不到 `__cause__` 或 `value`。将检查限定为无待处理异常时的常规写入后，重新构建并重跑既定用例；未改动原程序、预期或抽样名单。
