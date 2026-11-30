# MiniPy v5.4 · DeepSeek 15 例补丁

独立的增量补丁，输入必须为上传的 MiniPy v5.4 原始作品，SHA-256 为：

`c2f0fb69428bd6c72fcbed35c4ee94e0eeaaf34b7255e93c01cfe00e879be09a`

不需要重放 v4 历史补丁。构建器读取原 SB3、应用本轮积木图补丁，调用 v5 图验证器，并输出新的 SB3；不覆盖基线。资源和造型字节保持不变。

## 构建

在解压后的目录顶层运行（Node.js 24）：

```sh
node v5/tools/build-report-repair.cjs /path/to/MiniPy_v5.4.sb3 MiniPy_v5.4_15fix.sb3
```

## 验证

安装测试所需 Scratch VM（运行器为仓库原有 `v5/tests/run.cjs`）：

```sh
npm install --prefix vm scratch-vm@5.0.300
export MINIPY_VM="$PWD/vm/node_modules/scratch-vm"
export MINIPY_MAX_MS=60000
node v5/tests/deepseek15.cjs MiniPy_v5.4_15fix.sb3 /path/to/MiniPy_v5.4_DeepSeek_Test_Report.md deepseek15.json
node v5/tests/repair-boundaries.cjs MiniPy_v5.4_15fix.sb3 boundaries.json
node v5/tests/run.cjs MiniPy_v5.4_15fix.sb3 smoke.json semantic,ascii,objects,aliases,dictviews,dictviews-boundaries,nestedrefs,nestedrefs-boundaries
```

`deepseek15.cjs` 从原 Markdown 提取 15 项未改写的原始程序，由 CPython 生成参考输出并重新载入 SB3 执行。`repair-boundaries` 是针对修复点的新边界测试。`results/` 保存本轮实测 JSON。

补丁未宣称完整实现 Python 文件系统、asyncio、元类、所有描述符、所有 Unicode 功能或所有性能压力用例。
