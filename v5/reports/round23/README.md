# MiniPy v5.4 Round 23 并行修复记录

基线为 GitHub main 的 Round 22（提交 `18c617d1a5fad81da824eedf8466b7ef835faca4`）。
成品 SHA-256：`54afac46baee49aab4c4c9e241fc3540b0434ed002566caa217c471854aca125`。重复构建的字节完全一致。

五组 GPT‑6.3 Astra 并行修复，每组 6 个不同程序。30 项都是新编写的独立 CPython 差分程序，在 Round 22 确认为终止报错或输出不一致；不是旧报告里的 30 个原题。旧报告 R1‑16、R1‑24 已在基线通过；合并报告 #35、#88、#95、#40 和 Round 10 #080 没有获得新的完整失败→通过证据，不计入本轮。

## 集成验证

- TurboWarp：新增 **30/30**，均与 CPython 3.12.16 输出及预期错误一致，原程序不改且调用栈清空。
- 原版 Scratch VM 5.0.300：新增 **30/30**。
- 上版边界复测 **37/37**；历史原题抽测 **21/21**。抽测不等同于所有旧报告的全量回归。

## 每组修复与证据

| 小组 | 主要修复 | 新增通过 |
|---|---|---:|
| 闭包与生成器 | 生成器身份、重入、反射与迭代协议；匿名函数名称、参数默认值反射 | 6 |
| 对象与容器 | 带不同数据源的字典更新、字典视图、实例命名空间 | 6 |
| 数值与算法 | 浮点地板除与余数、负数或浮点幂、大整数模幂 | 6 |
| 语法与异常 | 星号展开、字典解包、多目标删除、受限类型标注、调试 f 字段、带分隔符进制整数 | 6 |
| 内置函数与文本 | 六项 Unicode 字符串判断方法 | 6 |

逐例源码在 `v5/tests/round23-cases.json`，输出、异常、源哈希及环境在 `evidence.json`。所有程序均由同一 RUN 入口执行。

## 验证与构建方式

在 Round 22 仓库根目录解包，使用 Node.js 24 和同版本仓库的 `_work/sb3lib.js`。

```bash
node v5/tools/build-report-repairs-round23.cjs MiniPy_v5.4_round22.sb3 MiniPy_v5.4_round23.sb3 \
  v5/patches/round23-{closure,objects,builtins,syntax,algorithms}.cjs
MINIPY_VM=/absolute/path/to/vm MINIPY_MAX_MS=35000 node --stack-size=4900 \
  v5/tests/round23-run.cjs MiniPy_v5.4_round23.sb3 v5/tests/round23-cases.json results.json
```

原版使用 Scratch VM 5.0.300；TurboWarp 适配器 `tw.cjs` 对应上一轮使用的 TurboWarp/scratch-vm 提交 `d0cce5b7097b765e5eb66a45823c1213aaa6569e`（2.1.46）。Python 路径可用 `PYEXE` 指定。

边界：类型标注仅支持受限的内置类型语法，不实现 `__annotations__` 反射或任意类型表达式；Unicode 新方法验证过实例调用，不承诺未绑定调用 `str.isdecimal(x)`；字典更新不声称涵盖所有签名组合。

本目录归档 Round 23 的构建与验证记录。
