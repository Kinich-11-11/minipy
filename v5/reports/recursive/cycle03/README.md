# MiniPy 递归改进 · 第 03 轮

[下载 SB3](../../../../MiniPy_v5.4_round40_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_03_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`1863a2a1f75fe818ab7060b7b14cbf84f6a1f238`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 291 | 300 |
| 运行报错 | 8 | 0 |
| 预算内未完成 | 1 | 0 |

从未通过到逐行一致：9 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：246/246 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`d9d5b345ba9713f31098c34cf7a977f781cf2d1294e9b2c3e0be6b491653a938`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=ac4d0834406ff25a815f5356cff90e2927b7d12f7f68da024e541ea62feeaf43 MINIPY_CYCLE=03 node build.cjs BASE.sb3 OUT.sb3 patches/G-deep-unpack.cjs patches/ast-bool-index.cjs patches/ast-frame-handlers.cjs patches/descriptor-delete.cjs patches/inplace-multiply.cjs patches/return-scope.cjs patches/scoped-alias.cjs patches/sequence-view-sum.cjs
```

## 修复概要

| 原例 | 修复 |
|---|---|
| G031、N011 | 为容器别名写回区分当前函数帧和调用者，避免同名形参污染调用者变量。 |
| G045 | 递归返回的局部容器不再与调用者同名容器误绑，修复追加后两个列表同步增长导致的不终止。 |
| G046 | 循环目标使用现有递归解包逻辑，正确处理多层元组。 |
| P036 | 序列下标接受 Python 的布尔索引（False 为 0，True 为 1）。 |
| P047 | 函数退出时清理本帧残留的异常处理记录，不干扰调用者捕获异常。 |
| S010 | 对字典及其视图执行 sum 时，先按迭代协议取得元素。 |
| O002 | 删除实例上的描述符属性时，分派描述符的删除方法。 |
| O016 | 对对象执行乘法增强赋值时，调用其原地乘法方法并保持正确对象身份。 |

额外回归检查包含旧版循环与嵌套异常清理见证、布尔索引邻近用例、运算符与描述符邻近用例，均与本轮 300 个原程序按源码去重。范围外、基线已存在的失败不计入本轮修复。
