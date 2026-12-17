# MiniPy 递归改进 · 第 207 轮

[下载 SB3](../../../../MiniPy_v5.11.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_207_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`236fcf00500594298ac2b440e027cc78fddd42c5`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 297 | 300 |
| 运行报错 | 3 | 0 |

从未通过到逐行一致：3 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`fd178956281a03129e91a5c57da196655a7fb190de04655d98b9f6fb06956ff7`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=95b4a40ffcd8b1bae71d8247b80d4f4a251e5f99456a5865dbe234312d74dc2b MINIPY_CYCLE=207 node build.cjs BASE.sb3 OUT.sb3 patches/generators.cjs patches/properties.cjs patches/unwind.cjs
```

# C207 / MiniPy v5.11：异步恢复与描述符分派

v5.10 基线 297/300，3 个报错，无输出差异和未完成。原始源码和双种子 CPython 预期不变。

- O-022：类上的调用优先使用真正的元类数据描述符；实例侧仍走同名的实例属性。两侧保存的回调分别修改原列表。18 个独立额外对照通过；未另跑该组可选固定基线。
- S-001：协程在 async with 的委托等待中收到 throw 后，允许 __aexit__ 自身暂停，再由下一次 send 恢复。正确传入并抑制原异常，清理记录不丢。额外配对 10/15→15/15。
- V-016：异步生成器挂起前保留绑定回调，asend 恢复后传入实际值并仅调用一次；正常结束报告 StopAsyncIteration。18 个独立额外对照全部通过。

三份补丁联合结构审计无重叠，重复构建字节一致。额外对照不计入正式新例或旧回归统计。

旧复测 C205-P-043 首遍宿主错误，按固定重试流程实际复跑后精确通过。
