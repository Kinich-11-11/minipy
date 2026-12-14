# MiniPy 递归改进 · 第 91 轮

[下载 SB3](../../../../MiniPy_v5.4_round128_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_91_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`6ceccf754d11d289bf0fde9f0ee6123fb5846dd6`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 298 | 300 |
| 运行报错 | 2 | 0 |

从未通过到逐行一致：2 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`949bf3d4251e54b355d34d2310103d493529ad916c3d962bff1caf458d214aa4`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=c5583ce520cf52b4990c0d625eb6fb4dd1a52c839313bc1a4c5bf9674ec648fe MINIPY_CYCLE=91 node build.cjs BASE.sb3 OUT.sb3 patches/returned-callable-statement.cjs
```

# 第 91 轮修复说明

C91-O-017/O-019：以标识符起始的多段属性方法调用现在正确结束第一组参数，并调用返回的可调用对象，例如 `e.undo.pop()()`。保留接收者、参数求值顺序和闭包绑定；修复回调临时状态覆盖及原生函数放入列表时丢失类型。额外括号写法 `(e.undo.pop())()` 不属于此路径。

两条原例及预期不变，独立构建字节一致，专项 21/143 → 143/143，无新增回退或超时。
