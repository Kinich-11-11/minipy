# MiniPy v5.4 · 第六轮修复报告

日期：2026-12-04（北京时间）。依据 `MiniPy_v5.4_DeepSeek_Seven_Rounds_Failures_Report.md`。

- 基线：`a69034c551ea3a719c1404c24948478dcf1ac2de` / `MiniPy_v5.4_round5.sb3`。
- 最终构建：`MiniPy_v5.4_round6.sb3`，SHA-256 `921bc4e95ae3795052c952a43731afeaed652ca0ff54560d3e98df7846f2695a`，2,629,142 bytes。
- CPython 3.12.16、Scratch VM 5.0.300；用例独立加载，单例限制 180 秒 / 100000 VM step。耗时为并发环境实际墙钟时间。
- **原始报告 45 个失败用例中，本轮重跑 24 个，严格修复 12 个，尚有 33 个未解决（12 个已重测仍失败、21 个本轮未重测）。**
- 原始代码逐字保留，不调整算法、参数或运行规模；测试成功需 CPython 输出和异常一致、运行结束、源码不变且帧栈全部归零。

## 本轮修复的原始完整程序

| 编号 | 示例 | 基线判定 | 基线耗时(s) | 最新耗时(s) | 判定 | 主要修复 |
|---|---|---|---:|---:|---|---|
| R1-19 | 手写依赖注入容器 | 异常不一致 | 18.85 | 23.88 | 严格通过 | 恢复外层构造器及实参求值期间的调用者 self |
| R1-25 | 手写可组合的中间件管道 (HTTP 请求模拟) | 异常不一致 | 14.26 | 27.16 | 严格通过 | 保护嵌套 __repr__ 调用的外层格式化状态 |
| R2-26 | 库存管理系统 (业务逻辑 + 事务) | 异常不一致 | 26.53 | 33.67 | 严格通过 | 嵌套构造参数后恢复当前 __init__ 目标 |
| R2-29 | 简易日志分析器 (解析 + 聚合) | 输出不一致 | 25.35 | 37.08 | 严格通过 | 保留属性列表 append 的接收者标记 |
| R2-34 | 简易版本控制系统 (diff + patch) | 输出不一致 | 27.85 | 39.03 | 严格通过 | 保留终止换行和恰好 26 字符换行的显示语义 |
| R3-01 | 待办事项清单 (基础 OOP) | 输出不一致 | 23.46 | 24.97 | 严格通过 | 属性列表 append 中构造对象后回写真实接收者 |
| R3-08 | 简易文本 RPG (回合制战斗) | 输出不一致 | 22.61 | 29.58 | 严格通过 | 递归格式化和末尾换行均正确 |
| R5-17 | 简易资源池 (上下文管理器 + 队列) | 异常不一致 | 32.01 | 35.49 | 严格通过 | 格式化对象时保留自动字段下标和实参列表 |
| R6-26 | 简易对象池 (上下文管理器 + 生成器) | 异常不一致 | 21.26 | 40.80 | 严格通过 | 保存递归格式化的外层实参、字段与缓冲区 |
| R6-29 | 简易事件溯源 (事件重放) | 输出不一致 | 28.16 | 31.06 | 严格通过 | 保留外层字符串前缀和对象格式化缓冲区 |
| R7-31 | 简易几何计算器 (向量 + 多边形) | 异常不一致 | 31.15 | 29.84 | 严格通过 | 嵌套对象格式化不覆盖外层自动计数 |
| R7-32 | 简易文本摘要 (提取关键词) | 异常不一致 | 9.14 | 104.33 | 严格通过 | 引号内 for 和标点不再被识别为语法 |

## 解释器改动

1. 按对象渲染回调建立独立格式化上下文，对 `__repr__`、`__str__`、`__format__` 的调用保存外层字段扫描器、自动下标、位置/命名实参及 print 缓冲区，回调返回时恢复。
2. 在 list.append 的实参求值前后保存并恢复接收者对应的 token 与 Kind。嵌套用户函数/构造器触发源码重新 token 化时，不再把接收者 `__recv` 丢成原源码属性名。
3. 从实例构造栈与稳定的类名参数重新确定当前 `__init__`，不使用嵌套实参求值后残留的 cfull/iid。借助方法接收者栈，在实参求值完成之后再绑定构造器的 self；关键字参数可以访问调用者的 self。
4. 修正 Output 显示分行：末尾换行产生空逻辑行；恰好 26 字符的换行不会产生多余空行。
5. 在字典、列表、推导式与调用实参括号扫描中区分字符串值与语法 token，防止引号中 `for`、`:`、括号被误判。补充 ConnectionError 及其常见 OSError 派生异常；此扩展的独立复现通过，但 R6-23 仍存在闭包异常类型参数问题，未计为修复。

## 其他回归

- 旧版对象、别名、语义套件：31/31 通过（对象 10，别名 8，语义 13）。
- 数值执行器专项：6/6 通过（scalar、object、return_alias，以及上一轮 QR、神经网络、TSP 的缩短迭代诊断；此处不声称三例完整程序再次跑完）。
- 通过边界探针 17 例：direct_append、repr_format、repr_print、constructor_receiver、invoke_closure、exc_names、dictstring、keyword_set、nested_ctor、keyword_ctor、print_lines、super_fmt、attr_append、nested_append、nested_format、unpack_underscore、multiline。
- 尚未解决的独立诊断 3 例：tuple_gen_map、closure_self、tuple_gen；均未计入原始修复数。
- 上述边界探针不计入本轮报告原始程序的 12 项修复。

## 仍未通过的本轮重测程序

| 编号 | 示例 | 最新耗时(s) | 最新判定 |
|---|---|---:|---|
| R1-22 | 手写简单的正则替换 (模板引擎) | 10.83 | SyntaxError: expected colon in dictionary（行 105） |
| R2-30 | 简易购物车 (折扣规则引擎) | 22.65 | AttributeError: 'PercentOff' object has no attribute amount_placeholder（行 127） |
| R2-31 | 简易 Key-Value 数据库 (持久化 + 索引) | 18.93 | ValueError: too many values to unpack (expected 1, got 3)（行 104） |
| R2-32 | 简易聊天消息队列 (发布订阅 + 消息过滤) | 22.41 | AttributeError: 'Broker' object has no attribute 'received'（行 104） |
| R4-01 | 简易成绩管理系统 (类魔术方法 + 排序) | 25.29 | AttributeError: 'dict' object has no attribute 'append'（行 44） |
| R4-02 | 简易 LRU 缓存 (装饰器 + 闭包) | 25.35 | 输出不一致 |
| R4-04 | 简易事件调度器 (堆 + 闭包) | 22.72 | NameError: name 'print' is not defined（行 59） |
| R5-11 | 简易优先级任务看板 (魔术方法 + 排序) | 25.46 | AttributeError: 'str' object has no attribute 'append'（行 46） |
| R5-16 | 简易文本差异 (手写 diff + 格式化) | 24.48 | NameError: name '_' is not defined（行 72） |
| R6-21 | 简易规则引擎 (规则链 + 短路) | 26.53 | SyntaxError: expression（行 70） |
| R6-23 | 简易重试机制 (指数退避 + 装饰器) | 24.06 | NameError: name 'exceptions' is not defined（行 60） |
| R7-39 | 简易日程冲突检测 (区间 + 排序) | 45.52 | TypeError: 'dict_items' object is not iterable（行 109） |

其他 21 例未重测：R1-16、R1-17、R1-18、R1-23、R1-24、R2-35、R3-10、R4-08、R4-09、R4-10、R5-12、R5-14、R5-18、R5-19、R6-24、R6-27、R6-28、R7-34、R7-36、R7-37、R7-38。

## 复现命令

```bash
node v5/tools/build-report-repairs-round6.cjs MiniPy_v5.4_round5.sb3 MiniPy_v5.4_round6.sb3
MINIPY_VM=/path/to/scratch-vm node v5/tests/seven-rounds.cjs MiniPy_v5.4_round6.sb3 v5/tests/round6-original-cases.md round6-results.json all
MINIPY_VM=/path/to/scratch-vm node v5/tests/seven-rounds.cjs MiniPy_v5.4_round6.sb3 probes round6-probes.json all
MINIPY_VM=/path/to/scratch-vm node v5/tests/run.cjs MiniPy_v5.4_round6.sb3 round6-regression.json objects,aliases,semantic
```

机器可读的实际结果：`v5/reports/round6/results.json`。原始完整通过用例归档在 `v5/tests/round6-original-cases.md`。
