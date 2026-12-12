# MiniPy v5.4 · Round 21 修复记录

- 基线：Kinich-11-11/minipy main @ 4665947640ac938652ebd1617f358f092883fed3
- 原题：MINIPY_MERGED_FAILURE_REPORT_round15.md（122 项合并编号，不是旧报告的单独编号）
- 原报告 SHA-256：e55b6e18a7628ea75331225d9d1dcab21eb7f08fca33eec368979e893675a69a
- 成品 SHA-256：ddc0c9165c419b2baefbb7c9b76c614b48d9c11a070ae93c384acd87c836af65
- 本次筛查 65 个候选；基线已通过 27 项，不计新增：3, 4, 5, 7, 9, 11, 12, 13, 15, 17, 20, 24, 27, 30, 31, 33, 36, 50, 62, 67, 70, 90, 91, 96, 98, 101, 120。
- 对照确认新增 12 项：1, 14, 19, 34, 39, 41, 42, 48, 49, 60, 61, 65。
- 成品通过、但基线仅超时未判定，不计新增：无。
- 旧版护栏测试通过：10, 64, 86, 87, 92, 93, 121, 122。
- 未纳入本版通过统计的其余候选：6, 18, 35, 37, 38, 40, 63, 68, 88, 89, 94, 95, 99, 100, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113。

## 还差 13 项的原因

本轮只计入 Round 20 同一原题有明确错误或输出不一致、Round 21 完整通过的程序。余下候选以递归搜索、图算法、大量嵌套迭代、进化算法和神经网络训练为主，短测未跑完不等于仍有语义错误。若继续，应先按原题延长基线，分清解释器步数上限、宿主运行时间与错误输出，再针对已确认的失败修复。没有通过放宽断言、缩减输入或改动训练轮数来补齐目标。

## 完整原题的对照结果

| 编号 | 原程序 | Round 20 | Round 21 | 执行环境 |
|---:|---|---|---|---|
| 1 | p0105_perfect_numbers.py | LimitError: step limit reached | 通过，14.14 秒 | TurboWarp → TurboWarp |
| 14 | p0535_capture_print.py | NameError: name 'globals' is not defined | 通过，20.58 秒 | TurboWarp → Scratch + TurboWarp |
| 19 | p0733_feedback_queue.py | 输出不一致 | 通过，13.35 秒 | TurboWarp → Scratch + TurboWarp |
| 34 | p0940_maze_shortest_all_pairs.py | LimitError: value exceeds 16384 chars | 通过，18.54 秒 | TurboWarp → TurboWarp |
| 39 | p0957_sokoban_solver.py | LimitError: value exceeds 16384 chars | 通过，166.48 秒 | TurboWarp → TurboWarp |
| 41 | p0969_student_grades_system.py | KeyError: 'rank' | 通过，6.69 秒 | TurboWarp → Scratch + TurboWarp |
| 42 | p0976_task_tracker_system.py | ValueError: dependency cycle among api, docs, integration, schema, testing, ui | 通过，8.07 秒 | TurboWarp → Scratch + TurboWarp |
| 48 | p1162_markdown_list_parser.py | 输出不一致 | 通过，3.79 秒 | TurboWarp → Scratch + TurboWarp |
| 49 | p1264_predator_prey_grid.py | LimitError: step limit inside function | 通过，91.50 秒 | TurboWarp → TurboWarp |
| 60 | p1324_pollard_rho_factorization.py | LimitError: step limit inside function | 通过，53.70 秒 | TurboWarp → Scratch + TurboWarp |
| 61 | p1327_fermat_little_theorem_check.py | LimitError: step limit reached | 通过，57.19 秒 | TurboWarp → TurboWarp |
| 65 | p1340_matrix_inverse_gauss_jordan.py | TypeError: unsupported operand type(s) for /: 'str' and 'str' | 通过，13.48 秒 | TurboWarp → Scratch + TurboWarp |

## 修复方式与边界

- 恢复容器引用编码。保留上一版的调用者作用域查找，列表、字典、集合不再把应共享的嵌套对象简单复制为值。
- 处理直接写入 globals()["名称"] 的赋值；保留属性中的内置可调用对象，语句形式的 print 优先检查实际绑定。没有实现 globals() 的所有字典操作。
- 对符合严格结构、类型和范围约束的整数循环提供快速路径：因子累加、跳过整除搜索中不命中的空迭代、二进制模乘。其他情况走原解释器。
- 对内部转义后的字典设置独立大小上限；一般字符串和字节上限不变。入口层的快速 RUN 可在全局预算内使用更大的单函数预算，递归调用和单步模式保留原值。

## 验证范围

新通过项中的普通 Scratch VM 5.0.300 复验编号：14, 19, 41, 42, 48, 60, 65。其余仅在 TurboWarp 编译模式确认，不代表它们能在原版 Scratch 的同一时限内完成。表中双环境行的时间以 Scratch VM 为准。原题 1 在独立数值补丁的普通 Scratch 测试中曾到 230 秒仍未结束，不算该环境通过。

原题 68、95 的短测曾在迭代中出现 StopIteration，截点时帧尚未清空，不按最终异常计。未把超时、宿主栈错误或旧版本已通过的程序当作本次修复。复测使用原题，基线和成品来自相同源码哈希；各批次时间上限不同，不能据此推断速度倍数。

## 如何验证

使用仓库原有的 v5/tests/round14-report.cjs 和 run.cjs，载入归档后走用户的 RUN 入口，测试源代码取自原报告，比较对象为同报告冻结的 CPython 输出。只有运行结束、输出逐行一致、错误匹配、源程序未变、运行栈归零才判通过。短探针、原有通过项和未结束的运行不计修复；超时中途出现的 StopIteration 不能作为最终错误。计时受并发和 VM 影响，不是同机性能比较。未逐例重新运行全部 122 项，也未向远端推送。

1. 在上述提交的仓库根目录解压源文件，保留 v5 目录层级。使用 Node.js 24，_work/sb3lib.js、v5/graph.cjs 与 v5/validate.cjs 均取自该提交。
2. 构建：`node v5/tools/build-report-repairs-round21.cjs MiniPy_v5.4_round20.sb3 rebuilt.sb3`。
3. 运行：设置 MINIPY_VM 为 scratch-vm 5.0.300 包的绝对路径，或为附带的 TurboWarp 适配器绝对路径。适配器依赖同目录的 tw/，对应 TurboWarp/scratch-vm 提交 d0cce5b7097b765e5eb66a45823c1213aaa6569e（2.1.46），安装生产依赖后启用编译和 warpTimer。
4. 设置 MINIPY_MAX_MS=600000 后运行：

`node --stack-size=4900 v5/tests/round14-report.cjs rebuilt.sb3 MINIPY_MERGED_FAILURE_REPORT_round15.md 1,14,19,34,39,41,42,48,49,60,61,65 results.json`

附带的独立边界用例可通过 node boundary.cjs rebuilt.sb3 boundaries.json 运行，结果见 boundaries.json，不计入原题数量。

证据：evidence.json 含源程序哈希、完整输出、异常、运行时长和退出状态。intermediate 仅供排查，不是成品的通过证据。
