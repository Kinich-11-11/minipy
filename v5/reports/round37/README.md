# MiniPy v5.4 · Round 37

[下载 SB3](../../../MiniPy_v5.4_round37_turtle.sb3) · [源码与验证包](MiniPy_Round37_sources_and_evidence.zip)

从 Round 36 构建，保留 Turtle 画板。在 TurboWarp VM 2.1.46 编译模式下运行 MiniPy，与 CPython 3.12.16 对照。

- 三批共 30 例：**29 例输出逐行一致，1 例仅三个耗时字段不同**。24 例保留原程序，另 6 例修正了示例自身问题，原版与修正版在验证包中分别保留。
- 修复类体方法别名、浮点与大整数混算、补偿求和和复数求和、元组排序、`json.dumps(sort_keys=...)`、正则前瞻和反向引用。
- 20 万项归约避免构造中间列表；原程序的数值输出保持一致。
- 同一构建通过 **272/272** 个旧版回归样本。未声明重跑以往全部样本或全部验证原生 Scratch。

SB3 SHA-256：`0ea9720ac494ab95833540eb03b982496540bc41e21d3ac19b7313e11c5aefdb`。验证包 SHA-256：`5a8543805cfe68310d9d6cdc6105bd49f3f095d2852b0a37daa583247831c76a`。
