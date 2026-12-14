# MiniPy 递归改进 · 第 78 轮

[下载 SB3](../../../../MiniPy_v5.4_round115_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_78_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`0ce4e3e371b713b5bd9c435f6942d28fd1079f4e`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 4 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`6ffac3910bba410e98233763fa356d3c297e5e0395dcf5ecf3104d337765a5f9`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=f48273184bd63c86f90c5e8db72f11970876fe484e228c3d69a909931b57c939 MINIPY_CYCLE=78 node build.cjs BASE.sb3 OUT.sb3 patches/composite-slice-key.cjs patches/map-dict-alias.cjs patches/reverse-dict-iterator.cjs
```

# 第 78 轮修复说明

- C78-O-030：map 回调传递真实字典引用；实际返回的副本保持独立，生成器委托保留原游标引用。专项 77/187 → 187/187。
- C78-O-033、O-035：复合下标中的切片作为元组分量送入用户方法；嵌套原生列表接收已求值的切片对象时按切片赋值。专项 19/136 → 134/136，两项既有解析限制未改（省略号以及赋值键含字典字面量时的括号匹配）。
- C78-O-042：普通 `reversed(dict)` 复用已有惰性反向键游标，不再返回快照列表。专项 33/154 → 154/154。

四个原例及其预期不变，各补丁两次构建一致，无新增专项回归。
