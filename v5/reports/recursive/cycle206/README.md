# MiniPy 递归改进 · 第 206 轮

[下载 SB3](../../../../MiniPy_v5.10.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_206_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`3456bf2bd00ebc54c57cacce98fbf45b02094ac4`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 297 | 300 |
| 运行报错 | 1 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：3 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`95b4a40ffcd8b1bae71d8247b80d4f4a251e5f99456a5865dbe234312d74dc2b`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=0519cb02320e4e7db3521da5e4da4755fffb448364fb65294531d183e8434e0f MINIPY_CYCLE=206 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/containers.cjs patches/properties.cjs
```

# C206 / MiniPy v5.10：反射运算与活引用

v5.9 基线 297/300：2 个输出不符、1 个运行报错，无未完成。原始程序和双种子 CPython 预期不变。

- O-010：反射减法使用原字典引用。回调返回的 values 视图能看到旧字典后来新增的键，即便变量已重新绑定。22 项额外配对从 7 项提升到全部通过。
- O-022：反射乘法返回的原生 list.extend 存入槽后，调用与 __self__ 均保持原列表身份。18 项独立对照全部匹配 CPython；未另跑该组可选固定基线对照。
- O-049：属性 **= 把反射幂返回的绑定方法直接交给 setter，不再将它重新解释为源码；回调更新原来的列表。26 项额外配对从 16 项提升到全部通过。

三份补丁联合结构审计无冲突；独立构建可复现。额外对照不计入正式的新例和旧回归。
