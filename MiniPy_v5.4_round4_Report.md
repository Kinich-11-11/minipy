# MiniPy v5.4 · 第四轮回归修复报告

基线：GitHub main `49160214b32e376664eb2fe3a7d49994bba4be74`，`MiniPy_v5.4_round3.sb3`。

**完整原程序新增通过 10 例：7 例严格输出一致，3 例实际耗时归一化后通过。** 未以边界探针凑数，原程序源码未修改。

- 最终构建：`MiniPy_v5.4_round4.sb3`
- SHA-256：`e1a1f17e180acc35d61cdcc8af7af19a9ed83dc9233fbc49a321fed2f226b529`，文件大小 2,488,301 bytes；532 个资源逐字节不变。
- CPython 3.12.16 / Scratch VM 5.0.300 / Node.js 24.22.3。并行测试耗时只代表本次实测。
- 旧回归：C16 33/33；最终 C18 追加复测 7 个高风险旧程序全部通过。C16 到 C18 的唯一行为修订是嵌套路径写入期间保存外层寄存器，完整 ORM 与方法返回值写回边界由 C18 通过。以下新增 10 例均在同一最终 C18 测试。

## 完整原始程序

| ID | 测试程序 | 修复内容 | 实测耗时(s) | 判定 |
|---|---|---|---|---|
| 5 | 异步编程入门 | async def、await、gather 与实际定时调度 | 17.73 | 耗时归一化通过（5.92s / CPython 3.00s） |
| 11 | Async Programming | 同上，英文原程序 | 17.75 | 耗时归一化通过（6.46s / CPython 3.00s） |
| 20 | 异步并发演示 | 同上，完整并发示例 | 16.99 | 耗时归一化通过（5.97s / CPython 3.00s） |
| 70 | Brainfuck 解释器 | 大重复列表稀疏存储；引号中的比较符号 | 89.40 | 严格通过 |
| 87 | Thompson NFA 正则表达式引擎 | 集合源生成器每次独立创建；22 项匹配全部正确 | 129.56 | 严格通过 |
| 91 | 上下文管理器 | 长整数累加循环、with 退出时机、构造器参数 | 20.38 | 严格通过 |
| 92 | 描述符与属性控制 | 描述符 get/set/set_name、实例字典和属性访问 | 22.70 | 严格通过 |
| 93 | dataclass 风格元类 | 元类命名空间、显式方法 receiver、解包引用绑定 | 25.49 | 严格通过 |
| 102 | AOP/缓存元类 | 动态方法包装、缓存引用身份与函数名 | 20.14 | 严格通过 |
| 103 | ORM 模拟 | 类属性、继承描述符、调用者参数求值、嵌套 setdefault 写回 | 33.62 | 严格通过 |

## 修复原理与验证

- 将大规模不可变单元素重复列表表示为默认值与稀疏修改记录；保留已有别名发布路径，避免 16384 字符限制。支持本轮覆盖的 len、索引、索引写入、append；超大列表的完整 repr 尚未实现。
- 在经过限定的整数 range 循环中批量计算两个可证明独立的加法更新，保留循环终值、步骤限制和 with 退出边界。
- 将 async 函数的受支持 await 语法降为可暂停协程；事件循环按实际时间调度 sleep、gather 以及结果回收，未模拟或伪造耗时。当前不是完整 asyncio 实现；表达式中嵌套 await（如 `print(await asyncio.gather(...))`）仍不支持。
- 描述符支持 `__get__`/`__set__`/`__set_name__`，实例 `__dict__` 是实际可变引用，类别名与 MRO 查找可用于相关属性。
- 自定义元类 __new__ 接收真实命名空间与类方法，支持安装动态生成的函数及方法包装；函数名、元组与解包绑定、方法参数的调用者环境被纠正。当前不声称完整支持 CPython 的全部 type/metaclass 协议。
- 对字典更新保留未改变的嵌套引用；解包是新绑定而非改变旧容器；对 `d.setdefault(k,{})[i]=v`，保存外层赋值路径并提交至实际树中的子引用，避免自引用。
- 集合作为有限生成器源时每次新建独立迭代器；原 NFA 匹配程序的全部 22 项判断一致。

## 边界检查（不计入 10 例）

| 用例 | 判定 | 说明 |
|---|---|---|
| set-generator-repeat | 通过 | 输出一致 |
| unpack-container-rebind | 通过 | 输出一致 |
| unpack-nested-reference | 通过 | 输出一致 |
| bound-argument-receiver | 通过 | 输出一致 |
| class-attribute-alias | 通过 | 输出一致 |
| descriptor-inheritance | 通过 | 输出一致 |
| instance-namespace | 通过 | 输出一致 |
| namespace-nested-identity | 通过 | 输出一致 |
| metaclass-wrapper | 通过 | 输出一致 |
| compact-repetition | 通过 | 输出一致 |
| literal-operators | 通过 | 输出一致 |
| async-gather | 未通过 | SyntaxError: expression |
| method-return-path | 通过 | 输出一致 |

## 剩余

ID 84 QR 分解仍未通过；ID 61 神经网络、62 遗传算法 TSP 历史限时未完成，结果未确认。ID 94 仅非确定性地址不同，归一化后已有通过证据，不计作新增修复。外部 requests 两例不计入。

累计有效 101 例：严格通过 94（93.07%），考虑异步实际运行耗时后通过 97（96.04%），再考虑 ID 94 不确定地址后 98（97.03%）。这是累计证据，非全量最新构建实跑通过率。

## 复现

```bash
node v5/tools/build-report-repair-round4.cjs MiniPy_v5.4_round3.sb3 MiniPy_v5.4_round4.sb3
MINIPY_VM=/path/to/scratch-vm node v5/tests/deepseek-next.cjs MiniPy_v5.4_round4.sb3 v5/tests/round4-original-cases.md round4-results.json 5,11,20,70,87,91,92,93,102,103
MINIPY_VM=/path/to/scratch-vm node v5/tests/round4-boundaries.cjs MiniPy_v5.4_round4.sb3 round4-boundaries.json
```

完整实跑证据位于 `v5/reports/round4/results.json`，区分最终 C18 与前一候选 C16。
