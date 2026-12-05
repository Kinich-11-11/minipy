# MiniPy v5.4 · 第九轮修复与验证报告

日期：2026-12-05（北京时间）。

- 基线：`c633978d589d8ac347048165a1c7662569f22e68` / `MiniPy_v5.4_round8.sb3`。
- 基线 SHA-256：`6b5d576a9e51ce286a62ac07d3e9dc66db0824a51ab8ac0d5ac9f2bfd9412eea`。
- 候选：`MiniPy_v5.4_round9.sb3`，SHA-256 `882061f0ad0c8ec441ab1e3a786bfe7364530decdc61d8a41a276d5efe2d5e48`。
- CPython 3.12.16；每个原始程序独立加载，单例限制 180 s / 100000 VM step。耗时是并发环境下的实测墙钟时间，并非单线程基准。
- 严格通过条件：原始代码不变，CPython 输出与异常一致，RUN 完成，源代码完整，VSave、LSave、FnStack 均归零。
- **最终候选新增 4/11 例严格通过；此前 34/45 个通过案例所对应的历史累计变为 38/45（本轮未完整重跑先前的 34 例）。对象、别名、语义回归组 31/31 通过。**

## 原始用例验证

| ID | 程序 | 耗时（s） | 最终判定 | 结果说明 |
|---|---|---:|---|---|
| R1-16 | 手写 Enum 与 NamedTuple | 29.37 | ❌ 异常 | Enum 全部输出正确；NamedTuple 的 repr、tuple()、asdict 已正确；`self.__class__(**values)` 仍报 `SyntaxError: missing expression`。 |
| R1-24 | 简易状态持久化 | 34.75 | ❌ 异常 | 序列化输出已正确，`object.__new__` 可分配实例；反序列化的嵌套类数据仍报 `KeyError: '__data__'`。 |
| R2-31 | Key-Value 数据库（索引） | 24.60 | ✅ 通过 | 索引构建、索引查询、更新和删除均与 CPython 一致。 |
| R2-35 | 协同过滤推荐系统 | 135.80 | ✅ 通过 | 相似度和加权推荐结果一致。 |
| R4-01 | 成绩管理系统 | 29.25 | ⚠️ 输出次序差异 | 所有排序、平均分和计算正确；科目字典的构建次序来自集合遍历，Python 不保证集合迭代顺序。严格逐行比较仍记为未通过。 |
| R5-18 | 加权随机选择 | 180.38 | ⏳ 超时 | 前五次随机选择正确；1000 次直方图过程尚未结束。 |
| R6-28 | 流式数据处理 | 55.06 | ✅ 通过 | 流式 filter/map/take、reduce、group_by、flat_map、count 完全一致。 |
| R7-34 | 迷宫生成与 BFS | 129.91 | ✅ 通过 | 迷宫、求解路径及渲染完全一致；表达式深度异常消失。 |
| R7-36 | 简化哈希、Merkle 树及工作量证明 | 180.23 | ⏳ 超时 | 基本哈希、盐值哈希、Merkle 树、校验均已输出；工作量证明过程尚未结束。 |
| R7-37 | 排序算法分析 | 180.13 | ⏳ 超时 | 冒泡、选择、插入排序统计正确，未完成后续排序及规模分析。 |
| R7-38 | 库存调度（贪心 + DP） | 180.00 | ⏳ 超时 | 产品和贪心规划正确；动态规划尚未结束。 |

严格未通过的剩余编号：R1-16、R1-24、R4-01、R5-18、R7-36、R7-37、R7-38。

## 修改内容

1. 表达式求值保存并恢复调用者的深度计数，消除早退路径造成的深度计数累积。
2. 元类方法保留显式类接收者，支持类对象的下标、迭代及成员判断；补充继承的缺省元类分配与 `object.__new__`，统一字典视图的迭代转换。
3. 复制继承方法时保留原函数的局部变量与闭包元数据；修复跨作用域的返回名称别名与激活代次间的陈旧可变值回写。
4. 字典下标插入及 `setdefault` 保留嵌套可变容器的引用，使通过字典视图获得的字典、集合可以正确修改原容器。
5. 添加重复访问的长序列数据缓存、非负整数的 4 位分块位运算及受保护的短模运算方法数值 VM 候选路径；性能问题尚未全部解决。

## 回归及构建复现

对象、别名、语义回归：**31/31**，最终归档 SHA-256 与报告一致。

```bash
node v5/tools/build-report-repairs-round9.cjs MiniPy_v5.4_round8.sb3 MiniPy_v5.4_round9.sb3
MINIPY_VM=/path/to/scratch-vm node v5/tests/seven-rounds.cjs MiniPy_v5.4_round9.sb3 seven-rounds-failure-report.md results.json R1-16,R1-24,R2-31,R2-35,R4-01,R5-18,R6-28,R7-34,R7-36,R7-37,R7-38
MINIPY_VM=/path/to/scratch-vm node v5/tests/run.cjs MiniPy_v5.4_round9.sb3 regression.json objects,aliases,semantic
```

机器可读原始结果：`v5/reports/round9/results.json`。

本轮同时恢复先前上传时被截断的 round 8 归档字节，确保仓库中的基线与构建脚本锁定 SHA-256 一致；不变更 round 8 的解释器实现或版本语义。
