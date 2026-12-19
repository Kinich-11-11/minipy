# MiniPy v5.29 · 递归改进第 225 轮

[下载 v5.29 SB3（Turtle）](../../../../MiniPy_v5.29.sb3) · [源码与验证包](MiniPy_Recursive_Cycle_225_sources_and_evidence.zip)

本轮按经授权的**优化 TurboWarp 测试环境**验收。SB3 字节未因测试后端而改变，并与重复构建逐字节一致。优化器只用于宿主测试，**未打包进 SB3**。默认 TurboWarp 门禁没有通过，本轮结果也不证明原版 Scratch、默认运行时或其他版本已经通过。

| 测试环境 | 冻结新例（300） | 固定旧例（100） |
|---|---:|---:|
| 默认 TurboWarp | 299/300 精确；1 例宿主堆耗尽 | 补充诊断 85/100 精确；15 例宿主堆耗尽，未通过正式旧例门禁 |
| 优化 TurboWarp | **300/300 精确** | **100/100 精确** |

优化环境的 400 个用例均用实际已编译的 Interpreter RUN 执行：源码未修改，输出匹配冻结的 CPython 3.12.16 参考，执行帧清空，无漏例、解释执行回退、宿主中断或重试。宿主内存中断不算语义错误，也不算通过。两份默认后端结果原样保留在验证包中。

### P045：完成执行验证，不计入新增修复

v5.28 基线已通过 `C225-P-045`；默认后端运行 v5.29 时因宿主堆耗尽中断。在优化环境中，原程序以已编译 RUN 执行，输出 `[1, 0] ['first', 'hint']`：迭代器消费了第一项，但长度提示抛出异常，两处赋值目标都没被写入。验证包附有原始源码、预期和通过凭据。

### 18 个此前未通过的原程序

v5.28 基线 282/300 精确，15 例报错、3 例输出不一致。以下 18 个原程序在 v5.29 的两种测试环境中均通过，未改源码或预期。这是原例数量，不等于 18 个独立缺陷。

| 原程序 | v5.28 基线 | 测试重点 |
|---|---|---|
| C225-N-020 | 运行报错 | Clipped error advances under coroutine cancellation |
| C225-N-036 | 运行报错 | Volume reorder commits final quotient after await |
| C225-O-010 | 运行报错 | True join stages bound casefold |
| C225-O-019 | 运行报错 | Slice coercion feeds native repetition |
| C225-O-021 | 输出不一致 | Annotation captures current owner |
| C225-O-039 | 运行报错 | Class decorated native storage selects alternative |
| C225-O-041 | 运行报错 | Native octet order ignores override |
| C225-V-001 | 运行报错 | Await target setter drift |
| C225-V-002 | 输出不一致 | Class scope comprehension differs |
| C225-V-008 | 运行报错 | Closure augmented await failure |
| C225-V-010 | 运行报错 | Single star arg suspends position tuple |
| C225-V-014 | 输出不一致 | Class decorator keeps scope before switch |
| C225-V-019 | 运行报错 | Yielded slice component del |
| C225-V-026 | 运行报错 | Exception match type read from descriptor |
| C225-V-028 | 运行报错 | Yield from star transfers tuple |
| C225-V-031 | 运行报错 | Bound dict accessor under context exception |
| C225-V-043 | 运行报错 | Setter awaits from nested target tuple |
| C225-V-049 | 运行报错 | Native bytearray del in unwind |

### 复核与重建

- C224 基线提交：`06bbb0b3f8cf71aa40ab4f398c5ac66c04abeca7`
- v5.29 SB3 SHA-256：`3be0776d91cf24059b6f83ccb7013a73f5bd807361752a8b386f5d80a1132e72`
- 固定清单 SHA-256：新例 `a112f0a7a301513ab69787bc1e3990e8c2b6e410413e8ad0be5cad262a505a2f`；旧例 `330d81d8ccf1a23a3f87ab2e06db976483df2a41ac8547750c5ee1255bc8207d`
- TurboWarp 源文件指纹：`114d3969800fc7297358deed9cb4608f529cdad7861c6c95f6191534f1cfe85c`；优化器 SHA-256：`8fee53570776fe4ab528af2b9804ae5cfacd4ddd6d74e8b93f27935d2480be3b`
- 优化环境验收总回执 SHA-256：`0f71b171356c5fd33e3d8e03351289d54be30174c26045dd571022c4ec542d52`；200 份工作进程凭据索引及校验脚本见验证包。

在验证包解压目录以 v5.28 SB3 作为 `BASE.sb3` 重建。重建步骤只应用 SB3 补丁，不会安装测试优化器：

```sh
MINIPY_BASE_SHA256=ed1ccf094d8b7442ca79ff5ddf9f4ec90958d888c7fc2dc24810676e78798f07 MINIPY_CYCLE=225 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/generators.cjs patches/properties.cjs patches/unwind.cjs
```
