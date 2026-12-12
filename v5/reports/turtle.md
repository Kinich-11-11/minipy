# MiniPy v5.4 Turtle · Round 28–37

想直接使用，下载 [Round 37 SB3](../../MiniPy_v5.4_round37_turtle.sb3)，在 Scratch 3 或 TurboWarp 中打开并点击绿旗。运行到绘图操作时会打开画板。点击 `main.py` 可切回代码，再切回 Turtle 时会保留当前图像。

| 轮次 | 构建 | 重建补丁、示例及验证记录（按各轮包内容） | 主要变化 |
| --- | --- | --- | --- |
| 28 | [SB3](../../MiniPy_v5.4_round28_turtle.sb3) | [源码与验证](round28/MiniPy_Round28_sources_and_evidence.zip) | 新增 Turtle 模块、画板标签、基础绘图与画笔控制。 |
| 29 | [SB3](../../MiniPy_v5.4_round29_turtle.sb3) | [源码与验证](round29/MiniPy_Round29_sources_and_evidence.zip) | 加入撤销、笔状态、图形记录、世界坐标、屏幕点击和键盘事件。 |
| 30 | [SB3](../../MiniPy_v5.4_round30_turtle.sb3) | [源码与验证](round30/MiniPy_Round30_sources_and_evidence.zip) | 加入自定义多边形形状、海龟鼠标事件、文本与数字输入框。 |
| 31 | [SB3](../../MiniPy_v5.4_round31_turtle.sb3) | [源码与验证](round31/MiniPy_Round31_sources_and_evidence.zip) | 加入复合形状、直线动画，完善事件回调。 |
| 32 | [SB3](../../MiniPy_v5.4_round32_turtle.sb3) | [源码与验证](round32/MiniPy_Round32_sources_and_evidence.zip) | 加入 FIT 与 1:1 画板视图，不改变绘图坐标。 |
| 33 | [SB3](../../MiniPy_v5.4_round33_turtle.sb3) | [源码与验证](round33/MiniPy_Round33_sources_and_evidence.zip) | 加入 `teleport(fill_gap=...)`，支持分开或保留填色轮廓。 |
| 34 | [SB3](../../MiniPy_v5.4_round34_turtle.sb3) | [源码与验证](round34/MiniPy_Round34_sources_and_evidence.zip) | 改进 `write()`：按字形宽度排版、逐行对齐、支持 `move=True`。 |
| 35 | [SB3](../../MiniPy_v5.4_round35_turtle.sb3) | [源码与验证](round35/MiniPy_Round35_sources_and_evidence.zip) | Turtle 标签移除指针；FIT 与 1:1 改为黑白灰方形按钮。 |
| 36 | [SB3](../../MiniPy_v5.4_round36_turtle.sb3) | [源码与验证](round36/MiniPy_Round36_sources_and_evidence.zip) | 修复运行时错误，L16–L21 全量 1,200/1,200 匹配。 |
| 37 | [SB3](../../MiniPy_v5.4_round37_turtle.sb3) | [源码与验证](round37/MiniPy_Round37_sources_and_evidence.zip) | 修复数值运算、类作用域、排序、JSON、正则及大规模求和。 |

Round 35 SB3 的 SHA-256：`5770cb0f607d599f06eb7dfc53b1c03f01779a8976d3048d9cd3378c3488de51`。

Round 35 用真实 Scratch 渲染器验证了按钮交互、视图还原、世界坐标与文字布局，并通过 160 例旧功能抽测。此前 2,900 例全量记录对应 [Round 27](round27/README.md)，不能当作 Round 35 的全量结果。早期 Turtle 构建以 Round 27 SB3 为起点，Round 36 和 Round 37 分别基于其上一轮；成品在 Scratch 中运行，不需要 Node 或外部画板服务。

[Round 36 变更与验证摘要](round36/README.md)记录了 44 例报错及 8 例限时未完成的复测结论。

[Round 37 变更与验证摘要](round37/README.md)：30 例中 29 例逐行一致，1 例仅计时不同；另有 272 例旧功能回归通过。
