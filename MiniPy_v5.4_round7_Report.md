# MiniPy v5.4 · 第七轮修复报告

日期：2026-12-04（北京时间）。基于 `MiniPy_v5.4_DeepSeek_Seven_Rounds_Failures_Report.md`。

- 基线：`31beab744ce5fb1babdadea0fd7523c79a5857f8` / MiniPy_v5.4_round6.sb3。
- 构建：MiniPy_v5.4_round7.sb3，SHA-256 `6aa6797db1f646dff4d3ce981847709a897e31c7a3dc21594ce6c7492671e3cc`。
- CPython 3.12.16、Scratch VM 5.0.300；每个原始程序独立加载，单例限制 180 s / 100000 VM step；耗时是并行测试环境中的实际墙钟时间。
- 严格通过条件：原程序逐字保留、CPython 输出和异常一致、RUN 完成、源码完整、运行帧全部归零。
- **本轮重测 29 个尚未解决的原始程序，新增 16 例严格通过；上一轮 12/12 例仍通过；原始 45 个失败中累计通过 28 例，尚余 17 例。**

## 本轮新增严格通过

| ID | 原始程序 | 基线耗时(s) | 本轮耗时(s) | 判定 | 主要改动 |
|---|---|---:|---:|---|---|
| R1-17 | 手写排序比较器 (cmp_to_key 风格) | 14.57 | 38.23 | 正常通过 | 递归序列比较保存外层比较下标和边界；字典视图与 key 处理 |
| R1-22 | 手写简单的正则替换 (模板引擎) | 8.12 | 33.95 | 正常通过 | 尾逗号字面量：避免空元素泄漏求值栈帧 |
| R1-23 | 手写链式验证 + 结果封装 (Result/Either 模式) | 13.40 | 44.49 | 正常通过 | 装饰器和对象显示回调独立于实际执行 |
| R2-30 | 简易购物车 (折扣规则引擎) | 19.29 | 41.39 | 正常通过 | 装饰器及 lambda 调用表达式求值 |
| R2-32 | 简易聊天消息队列 (发布订阅 + 消息过滤) | 18.76 | 40.76 | 正常通过 | 闭包 self 词法捕获及回调后接收者恢复 |
| R4-02 | 简易 LRU 缓存 (装饰器 + 闭包) | 22.17 | 27.20 | 正常通过 | 装饰器工厂、闭包、函数属性共享可变引用 |
| R4-04 | 简易事件调度器 (堆 + 闭包) | 23.68 | 27.96 | 正常通过 | 调用表达式与循环解包栈保护 |
| R4-09 | 简易图遍历 (类 + 生成器) | 25.49 | 33.09 | 正常通过 | 生成器元组目标解包和迭代栈保护 |
| R5-12 | 简易数据校验器 (装饰器链 + 闭包) | 18.50 | 22.80 | 正常通过 | 多层装饰器、表达式求值与词法闭包 |
| R5-14 | 简易事件总线 (观察者 + 闭包) | 25.35 | 29.66 | 正常通过 | 闭包回调以及函数值调用 |
| R5-16 | 简易文本差异 (手写 diff + 格式化) | 28.51 | 37.74 | 正常通过 | 字符串 token 判别和表达式栈恢复 |
| R5-19 | 简易多级缓存 (装饰器 + 分层) | 24.30 | 30.01 | 正常通过 | 装饰器工厂及多级缓存共享可变引用 |
| R6-21 | 简易规则引擎 (规则链 + 短路) | 24.92 | 26.71 | 正常通过 | 函数属性作为可调用值、生成器表达式参数 |
| R6-23 | 简易重试机制 (指数退避 + 装饰器) | 13.14 | 23.15 | 异常一致 | 运行期解析 except 的异常类及元组别名 |
| R6-27 | 简易命令解析器 (嵌套子命令) | 17.02 | 44.52 | 正常通过 | 尾逗号和函数/方法实参求值 |
| R7-39 | 简易日程冲突检测 (区间 + 排序) | 27.34 | 37.13 | 正常通过 | 生成器参数中元组目标解包 |

其中 R6-23 原始测试程序自身在 CPython 中亦以 ConnectionError: temporary failure #1 结束；本轮输出、异常与状态全部匹配，计为异常一致，而非正常结束。其余 15 例正常通过。

## 解释器级修复

1. 装饰器在定义处求值并按逆序直接应用可调用值；函数、绑定方法和实例使用相应调用入口。函数属性调用保留函数身份。
2. 隐式 self 参数登记为词法局部绑定；方法查找、返回路径不以最近的方法接收者覆盖闭包中的实际绑定。变量预览不执行用户的 __repr__。
3. 嵌套序列比较、解包循环以及列表尾逗号路径保存和恢复其外层状态；生成器语法扫描区分字符串 token 与语法 token。支持单实参生成器表达式对常用急切消费内置函数的求值。
4. 可变的函数属性和初始化它的词法绑定共享引用数据；属性重绑与原绑定独立。迭代器只绑定到与被迭代值一致的有效引用。
5. list.remove 在包含对象时使用用户定义的相等判断、保护外层查找状态；显式 object.__setattr__ 可走内置属性写入路径。
6. except 在处理时解析词法作用域的异常类或异常类元组别名。

## 非新增案例的回归测试

- 先前通过的完整程序 12/12：R1-19、R1-25、R2-26、R2-29、R2-34、R3-01、R3-08、R5-17、R6-26、R6-29、R7-31、R7-32。
- 旧版对象、别名、语义测试 31/31。
- 数值执行器最小对照测试 3/3（scalar、object、return_alias）。
- 边界探针 27/27 通过（通过：direct_append、attr_append、nested_append、repr_format、repr_print、nested_format、constructor_receiver、invoke_closure、exc_names、unpack_underscore、multiline、dictstring、keyword_set、tuple_gen、tuple_gen_map、nested_ctor、keyword_ctor、closure_self、print_lines、super_fmt、lexical_receiver_repeated、nested_sequence_compare、function_attribute_reference、remove_object_equality、exception_alias、decorator_factory、trailing_literal_comma）。
- 所有以上探针/旧用例均未计入本轮新增修复数。

## 仍未解决

| ID | 原始程序 | 本轮耗时(s) | 判定 |
|---|---|---:|---|
| R1-18 | 手写不可变数据结构 (冻结列表 + 写时复制) | 31.20 | TypeError: object cannot be interpreted as an integer（行 125） |
| R1-24 | 手写简单的状态持久化 (对象 <-> 字符串序列化) | 46.04 | AttributeError: 'object' object has no attribute '__new__'（行 162） |
| R2-31 | 简易 Key-Value 数据库 (持久化 + 索引) | 37.45 | 输出不一致 |
| R3-10 | 简易银行排队系统 (队列模拟) | 38.93 | SyntaxError: missing expression（行 104） |
| R4-01 | 简易成绩管理系统 (类魔术方法 + 排序) | 38.79 | 输出不一致 |
| R4-08 | 简易 CSV 处理 (文件模拟 + 上下文) | 32.97 | KeyError: 'age'（行 68） |
| R4-10 | 简易命令行参数解析 (类 + 装饰器) | 33.25 | AttributeError: 'ArgParser' object has no attribute options（行 78） |
| R5-11 | 简易优先级任务看板 (魔术方法 + 排序) | 31.60 | 输出不一致 |
| R5-18 | 简易加权随机选择 (生成器 + 累积概率) | 180.03 | 运行未完成（超时/步数限制） |
| R6-24 | 简易插件系统 (注册表 + 动态调用) | 26.00 | SyntaxError: missing expression（行 86） |
| R6-28 | 简易流式数据处理 (管道操作符) | 94.07 | 输出不一致 |
| R7-34 | 简易迷宫生成器 (DFS 回溯) | 73.87 | LimitError: expression depth（行 84） |
| R7-37 | 简易排序算法对比 (性能分析) | 97.60 | LimitError: expression depth（行 125） |

本轮未取得完整运行结果的 4 例：R1-16、R2-35、R7-36、R7-38。

## 复现

```bash
node v5/tools/build-report-repairs-round7.cjs MiniPy_v5.4_round6.sb3 MiniPy_v5.4_round7.sb3
MINIPY_VM=/path/to/scratch-vm node v5/tests/seven-rounds.cjs MiniPy_v5.4_round7.sb3 v5/tests/round7-original-cases.md round7-results.json all
MINIPY_VM=/path/to/scratch-vm node v5/tests/seven-rounds.cjs MiniPy_v5.4_round7.sb3 v5/tests/round6-original-cases.md round6-regression.json all
MINIPY_VM=/path/to/scratch-vm node v5/tests/seven-rounds.cjs MiniPy_v5.4_round7.sb3 probes round7-probes.json all
MINIPY_VM=/path/to/scratch-vm node v5/tests/run.cjs MiniPy_v5.4_round7.sb3 round7-regression.json objects,aliases,semantic
```

机器可读运行结果：`v5/reports/round7/results.json`。本轮新增严格通过的完整原程序归档：`v5/tests/round7-original-cases.md`。
