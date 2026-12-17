# MiniPy 递归改进 · 第 202 轮

[下载 SB3](../../../../MiniPy_v5.6.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_202_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`8af2cd81463bf3cf9c13d850a95c3b14f835bab1`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 291 | 300 |
| 运行报错 | 7 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：9 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`49972ea2dd5002b761bf595596bd78c00c75d17a6ae541aed4f6f1293accd63e`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=3bcb9d813b96323e60f5751427c8cea3badd945ceba0b7e535bcb2ffee130e52 MINIPY_CYCLE=202 node build.cjs BASE.sb3 OUT.sb3 patches/async.cjs patches/calls.cjs patches/containers.cjs patches/generators.cjs patches/properties.cjs patches/unwind.cjs
```

# C202 / MiniPy v5.6：高级特性组合修复

v5.5 基线：291/300 精确通过，7 个运行报错、2 个输出不符，没有未完成。保留原始源码和双种子预期。

- N-005：bytearray 的下标增量异或分别为读、写调用索引转换，保持中间右侧求值与副作用。冻结原例通过，29 项额外对照中 27 项通过；普通赋值和不可变 bytes 的两项额外探针未完成旧版配对，未计通过。
- O-001、S-024：修正单实参调用中的 await 和直接解包 await 结果。绑定回调仍写入原对象，异步生成器关闭仍运行清理。额外 34 个对照和定位用例通过。
- O-027、O-044：原生 setattr 向继承的插槽写入时保留实际引用；通过 float.__format__ 正确使用浮点子类的原生值、空格式的用户显示方法和动态宽度。35 项额外对照通过。
- O-040、V-046：list.remove 在比较回调修改列表后按当前内容删除；str.join 在拉取项前检查迭代器长度提示。32 项额外对照通过。
- S-015：异步 finally 挂起时不提前清空待返回的对象，恢复清理后保留最早捕获的引用。15 项额外对照由 8/15 提升到 13/15，另外两项是可在旧版复现的边界。
- V-033：生成器在内部 yield 之前捕获可调用对象，恢复时查找该对象类上最新的 __call__ 再展开星号参数，不换用后来重绑定的对象。18 项额外对照通过。

六份正式补丁联合审计无重叠。额外对照与正式 300 个新用例、100 个回归样本分别统计。
