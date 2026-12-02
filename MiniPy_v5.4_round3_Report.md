# MiniPy v5.4 · 第三轮回归修复报告

## 1. 结论与计数口径

以 GitHub `main` 的第二轮修复版（提交 `5480c338348999a991ed804584e42a3b01e488e5`）为基线。本轮修复主要集中在静态方法、迭代器协议、生成器暂停恢复和可变对象引用。

**新增 22 个独立回归复现从失败转为通过，新增 2 个原报告完整程序通过（ID 95、97）。** 30 个边界测试全部通过，其中 8 个本来就通过，未算作新增。原始完整程序的新增通过数没有达到 15，不能将拆出的边界复现混同于原 103 项测试。

- 构建产物：`MiniPy_v5.4_round3.sb3`
- 基线 SHA-256：`a5256690b865c5a607e6f528cd5186f00d326a21dc8b73216e7ae8ab89e7e69d`
- 最终 SHA-256：`fcafbe57c7cd6638c5192830a854bb0bf896265de15f56a3ac768c6ba9606e1c`
- 最终文件大小：2,410,563 bytes；532 个资源逐字节不变。
- 环境：Scratch VM 5.0.300、CPython 3.12.16、Node.js 24.22.3。
- 判定：独立运行 CPython 与 Scratch VM 中的原程序，对照输出（相同的 26 字符折行）、未捕获异常、终止状态、源代码完整性和调用帧余额。测试用例并行执行，耗时不能直接作为性能排名。

## 2. 完整程序修复

| ID | 测试程序 | 基线缺陷 | 本轮最终结果 |
|---:|---|---|---|
| 95 | 手写生成器工具集 | 推导式构造的两个迭代器指向相同的列表；生成器局部变量在恢复时被同名全局变量覆盖 | 正常通过（16.38 s）：groupby、zip_longest、chunked、pairwise、accumulate 的完整输出一致 |
| 97 | 自定义迭代类、Range 与链表 | `__iter__` 返回生成器时错误调用 `__next__`；大小写不敏感导致 Range 被当作 range；链表子节点引用和生成器 self 恢复失效 | 正常通过（12.58 s）：Range 和 LinkedList 的 repr、len、索引、成员判断、迭代全部一致 |

原程序源码保留于 `v5/tests/round3-original-cases.md`，未删减运行路径或改变测试参数。

## 3. 新增通过的独立回归复现（22 项）

| 类别 | 测试名称 | 数量 |
|---|---|---:|
| 静态方法和类值分派 | static-instance、static-class、static-keyword、static-mixed、class-alias-static | 5 |
| 自定义迭代协议 | generator-iter-list、generator-iter-sum、native-iter-list、generator-iter-nested、getitem-iter-nested、generator-receiver | 6 |
| 推导式中的独立迭代器 | comprehension-iterators、comprehension-iterator-length、comprehension-iterator-dicts | 3 |
| 可变容器身份 | append-child-reference、append-dict-reference、literal-child-reference、indexed-child-reference、path-self-rebind | 5 |
| 生成器局部和参数 | generator-local-shadow、generator-parameter-shadow | 2 |
| 标识符大小写 | class-range-case | 1 |

8 项基线已有通过的边界项（包括索引后重绑定与嵌套路径回写）在最终版仍通过。所有实际用例源代码可在 `v5/tests/round3-boundaries.cjs` 找到。

## 4. 修复实现

1. 类注册时区分静态方法与类方法：静态方法保留全部显式形参，不注入 self 或 cls；类值别名和 cls 参数复用真正的类方法分派。
2. 自定义对象的迭代器物化使用返回值的实际类型，统一消费 G/Y/O 迭代器；列表元素编码正确转义嵌套数据。
3. 推导式中迭代变量每次重新绑定，不再通过相同变量名共享已经创建的迭代器引用。
4. 生成器暂停时保存调用者已有变量槽中实际绑定的局部变量、形参和实例方法 receiver；恢复后仍维持独立作用域。
5. 被插入列表的可变子对象保留引用身份，原变量与容器索引别名同步。将已有绑定重新指向子节点时不建立自指路径。内部 mutation 回写保持原有身份，避免把回写误成用户新建引用，从而引入循环容器。
6. range 快捷路径使用精确名称比较，不再拦截同名但大小写不同的用户类 Range；不宣称所有内置分派的大小写问题均已解决。

## 5. 兼容性和剩余问题

前两轮 31 个完整修复用例以相同最终构建复测，**31/31 均通过**。ID 81 的 Dinic 最大流为 23、残量容量一致（17.08 s）；ID 66、96、98 的预期异常仍一致。此前的 8 个高风险边界用例抽测也全部通过。本轮累计在同一最终作品验证通过的原报告既有失败程序为 33 个（31 个前两轮修复 + 本轮 2 个），未发现上述回归集中的退化。

ID 94 的查询构造器并非实际查询结果错误：CPython 的 lambda repr 地址每次运行不固定，而 MiniPy 使用内部生成的地址。仅将查询行中的 lambda 地址视为不确定字段后，基线和最终版均与 CPython 一致；其他输出逐项不变。严格字符串比较仍记录为失败，不计入新增代码修复。

| 原报告 ID | 剩余状态 |
|---|---|
| 5、11、20 | async/await 和 asyncio.gather 待实现 |
| 61 | 静态方法参数绑定已纠正；完整神经网络训练仍未在本轮 90 秒限时内完成，无输出，功能结果尚未确认 |
| 62 | TSP 性能严重不足；用户已确认超过 600 秒，不能判定通过 |
| 70 | 30000 元素重复列表触发存储限制，待紧凑容器和性能专项 |
| 84 | QR 分解中的生成器表达式重复注册及数值循环尚待优化 |
| 87 | 正则引擎完整运行（111.78 s），但 22 个匹配判断仍有 9 项错误 |
| 91 | 上下文管理器组合和长循环性能待处理 |
| 92 | 通用描述符及实例字典协议待实现 |
| 93、102、103 | 元类、type 动态构造与类命名空间待实现 |

用户明确更正已通过的 ID 16、52、53、54、72、82、83、88 未计入新增修复；其中 ID 82 为一致抛出异常，不是正常返回结果。本轮没有重新运行全部原 103 项，故不发布新的全套件通过率。

## 6. 复现

```bash
node v5/tools/build-report-repair-round3.cjs MiniPy_v5.4_round2_16fix.sb3 MiniPy_v5.4_round3.sb3
MINIPY_VM=/path/to/scratch-vm node v5/tests/round3-boundaries.cjs MiniPy_v5.4_round3.sb3 round3-boundaries.json
MINIPY_VM=/path/to/scratch-vm node v5/tests/deepseek-next.cjs MiniPy_v5.4_round3.sb3 v5/tests/round3-original-cases.md round3-original.json 81,95,97
```

完整基线与最终测试结果记录于 `v5/reports/round3/results.json`。
