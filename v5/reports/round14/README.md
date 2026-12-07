# MiniPy v5.4 Round 14 — 共性问题修复

基线：GitHub main `e157756`，`MiniPy_v5.4_traceback.sb3`，SHA-256 `9df545fb0b2b17d58356e375f60abb3a364394ae98352c62c956c0d3f8187480`，与输入报告完全一致。

构建：`MiniPy_v5.4_round14.sb3`，2,798,486 字节，SHA-256 `06186dfe5a83d98277c80749475878d05b63ceaf814c0b027c0862d4142da17b`。

## 验证结果

- 从原 96 例失败中选取 42 例完整源码，运行修复后的 Scratch 项目。
- **31 例通过，11 例仍失败**。通过要求：原报告 CPython stdout 完全一致、无异常、RUN 完成、源码未改写、调用栈清空。
- 新增边界测试 13/14 通过；未通过的一项涉及字符串字面量直接链式调用，基线亦可复现，并非本轮引入。
- round13 边界回归 10/10 通过；traceback 回归 15/15 通过。
- 未重跑全部 1000 例，不推算全量通过率。

## 通过的报告编号

| 共性根因 | 报告编号 | 数量 |
|---|---|---:|
| `%` 格式化：先求值再按实际元组展开参数，隔离递归格式化状态 | 45、50、66、67、68、70、71、76、78、82、83、87 | 12 |
| 序列按元素字典序比较（非序列化字符串比较），恢复堆排序语义 | 41、42、43、46 | 4 |
| 内置 `format()` 正常调用分派 | 1、2、3 | 3 |
| 推导式嵌套解包按结构而非标识符数量绑定 | 6、15、53 | 3 |
| 引号内关键词及括号不是语法标记 | 26、51、65 | 3 |
| `list.extend()` 接受生成器、元组及其他 iterable | 57、59、61 | 3 |
| 多行 `min/max` 尾逗号不产生空参数 | 27、40 | 2 |
| 零的正分数次幂 | 5 | 1 |
| 合计 | | **31** |

## 已测试但仍不通过

| 编号 | 当前失败原因 |
|---|---|
| 12、16、60 | `dict.get` 方法引用尚不可作为 key 回调 |
| 20、22、24 | `filter()` 调用用户函数时参数绑定异常 |
| 23 | `map(str.upper, ...)` 方法引用不可调用 |
| 25 | `filter(lambda ...)` 表达式解析 |
| 49 | 括号字符串解析已推进；仍不支持 `%d` 接收 bool |
| 85 | 链式替换已推进；后续 lambda 参数绑定失败 |
| 86 | 链式替换已推进；后续 list.index 查找失败 |

## 复现

在仓库根目录运行：

```sh
node v5/tools/build-report-repairs-round14.cjs MiniPy_v5.4_traceback.sb3 MiniPy_v5.4_round14.sb3
node v5/tests/round14-report.cjs MiniPy_v5.4_round14.sb3 MINIPY_FAILURE_REPORT_v5.4_traceback.md 1,2,3,5,6,15,26,27,40,41,42,43,45,46,50,51,53,57,59,61,65,66,67,68,70,71,76,78,82,83,87 round14-results.json
node v5/tests/run.cjs MiniPy_v5.4_round14.sb3 round14-boundaries.json round14-boundaries
node v5/tests/traceback-console.cjs MiniPy_v5.4_round14.sb3
```

测试结果见 `results.json`。边界用例使用本机 CPython，原报告用例使用报告中的真实 CPython stdout。
