# MiniPy v5.4 · Round 22 验证记录

- 基线：GitHub main 的 Round 21，提交 7d718648af94997eebc62fb6a47c0b9695d847b4。
- 构建产物：MiniPy_v5.4_round22.sb3，SHA-256：`0e7965a3f0c468916f9d02a01834b582d5529b97c59739a284d11570f8f77376`。
- 测试来源：用户提供的 MINIPY_MERGED_FAILURE_REPORT_round15.md，共 122 个原程序。以合并报告中的编号为准，不按旧报告编号计算。非全量回归。
- 本版新增 **12 个完整原题在预算内通过**。其中 4 个基线有明确终止错误（109, 111, 112, 113）；8 个基线到时仍在运行（6, 18, 37, 38, 99, 103, 104, 108），仅能确认性能改善，不推断原版最终会报错。测试时长受并发影响，不作精确倍数比较。

## 对照结果

|编号|原程序|Round 21|Round 22（秒）|
|--:|---|---|--:|
|6|p0418_n_queens_count.py|到时未结束（270.10 秒）|1.36|
|18|p0693_sudoku_solver.py|到时未结束（270.15 秒）|3.35|
|37|p0951_tic_tac_toe_minimax.py|到时未结束（300.10 秒）|7.35|
|38|p0954_sudoku_solver.py|到时未结束（320.35 秒）|4.14|
|99|p1447_ga_tsp_order_crossover.py|到时未结束（270.21 秒）|64.80|
|103|p1451_ga_string_target.py|到时未结束（270.10 秒）|131.38|
|104|p1452_ga_tournament_pressure.py|到时未结束（270.46 秒）|60.17|
|108|p1460_ga_equation_fit.py|到时未结束（270.13 秒）|71.89|
|109|p1462_nn_xor_mlp.py|LimitError: step limit reached（269.75 秒）|7.40|
|111|p1466_nn_tanh_xor.py|LimitError: step limit reached（241.66 秒）|6.58|
|112|p1467_nn_minibatch_sgd.py|LimitError: step limit reached（266.84 秒）|3.41|
|113|p1469_nn_autoencoder.py|LimitError: step limit reached（279.35 秒）|7.31|

## 实现范围

- 补上数值编译器的惰性条件表达式、短路、比较链、整除、循环 continue 和负实数平方。对文本、数值序列、解包、zip、enumerate、切片、极值和 round 采用受限快路径。
- 参数采用引用身份判断；可支持的列表和单个简单实例先在隔离空间中运行，验证后再发布状态，避免失败回退时重复修改。对静态证明不存在局部赋值的全局读操作增加只读导入。
- 为模块层固定次数的密集循环建立临时数值执行区域，完成后写回结果，保留现有步数与堆大小上限。整数仿射状态更新仅在结构、输入与精度检查通过时使用快速路径。
- 修正普通表达式调用局部同名函数时误用内置 enumerate 或 zip 的问题。未把边界用例当作原题数量。

## 验证边界

- 判定通过要求：直接运行原始 SB3 的 RUN 入口、源程序保持原样、输出逐行等于报告内冻结的 CPython 结果、正常结束、无异常且三类调用栈归零。本轮新增项均为正常输出匹配。
- 使用 TurboWarp/scratch-vm 2.1.46 的编译模式（warpTimer=true），不是普通 Scratch VM 的全量验证。运行中暂存的 StopIteration 不当作终止异常。未使用改短的原题、模拟结果或主机脚本作为原题通过依据。
- 37/37 个独立边界测试通过。基线本次已通过而排除的编号：63, 89, 94, 100, 102, 105, 106, 107, 110。
- 普通 Scratch VM 5.0.300 另行确认的通过项：6；到时未结束项：无。其他新增项仅确认了 TurboWarp 编译模式。
- 另行复核的通过项（不重复计入）：1, 10, 14, 19, 34, 39, 41, 42, 48, 49, 60, 61, 64, 65, 86, 87, 92, 93, 121, 122。未通过或未结束的复核项：无。
- 本次基线中尚未取得新版通过证据的未通过项：35, 40, 88, 95。目标为追加 13 例，本版仍差 1 例。

## 复现

输入报告的 SHA-256：`e55b6e18a7628ea75331225d9d1dcab21eb7f08fca33eec368979e893675a69a`。

1. 将补丁包按路径解压到上述提交的根目录。使用 Node.js 24 和仓库已有的 _work/sb3lib.js、v5/graph.cjs、v5/validate.cjs、v5/tests/run.cjs 及 round14-report.cjs。
2. `node v5/tools/build-report-repairs-round22.cjs MiniPy_v5.4_round21.sb3 rebuilt.sb3`
3. 将 TurboWarp/scratch-vm 提交 d0cce5b7097b765e5eb66a45823c1213aaa6569e 的源码及生产依赖放在 tw/，设置 MINIPY_VM 为 tw.cjs 的绝对路径，MINIPY_MAX_MS 为 600000。
4. `node --stack-size=4900 v5/tests/round14-report.cjs rebuilt.sb3 MINIPY_MERGED_FAILURE_REPORT_round15.md 6,18,37,38,99,103,104,108,109,111,112,113 results.json`
5. `node boundary.cjs rebuilt.sb3 boundaries.json`。对照 evidence.json 与 boundaries.json 可核对各项输出、哈希、耗时、错误和退出状态。
