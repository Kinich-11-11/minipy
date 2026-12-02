# MiniPy v5.4 第二轮回归修复

本轮是上一轮 `MiniPy_v5.4_15fix.sb3` 的增量补丁。该基线的 SHA-256 必须为：

```
51ccfeffd28e3cc4e1fdade9eebae2e76dc1af67da3b32c6c9375fc748d00477
```

构建入口（Node.js 24）：

```sh
node v5/tools/build-report-repair-next.cjs /path/to/MiniPy_v5.4_15fix.sb3 MiniPy_v5.4_round2_16fix.sb3
```

构建器不覆盖基线；应用 `v5/patches/report-repairs-next.cjs` 后检查积木图、过程签名、父节点链接及资源完整性。

测试入口（将原报告路径替换为当前文件位置）：

```sh
npm install --prefix vm scratch-vm@5.0.300
export MINIPY_VM="$PWD/vm/node_modules/scratch-vm"
export MINIPY_MAX_MS=180000
node v5/tests/deepseek-next.cjs MiniPy_v5.4_round2_16fix.sb3 /path/to/MiniPy_v5.4_DeepSeek_Test_Report.md round2.json 2,8,14,24,63,66,69,73,75,81,86,89,90,96,98,99
node v5/tests/deepseek15.cjs MiniPy_v5.4_round2_16fix.sb3 /path/to/MiniPy_v5.4_DeepSeek_Test_Report.md previous.json
node v5/tests/run.cjs MiniPy_v5.4_round2_16fix.sb3 smoke.json semantic,ascii,objects,aliases,dictviews,dictviews-boundaries,nestedrefs,nestedrefs-boundaries
node v5/tests/next-boundaries.cjs MiniPy_v5.4_round2_16fix.sb3 boundaries.json
```

`deepseek-next.cjs` 从原报告提取原程序，用 CPython 3.12 独立执行后比较 Scratch VM RUN 的输出、异常与运行状态。`results/` 中保留最终构建的验证记录。

局限：本轮文件接口只支持 Scratch 作品内的只读虚拟 UTF-8 文本文件，无法直接访问主机文件系统；不表示所有 `os`、`sys`、`open` 模式、Unicode、装饰器及函数反射功能均已完整实现。
