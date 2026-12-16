# MiniPy 递归改进 · 第 185 轮

[下载 SB3](../../../../MiniPy_v5.4_round222_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_185_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`20eb31298baa5d50dc5b714f58032d9b4d6988a0`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 288 | 300 |
| 运行报错 | 8 | 0 |
| 输出不同 | 4 | 0 |

从未通过到逐行一致：12 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`aca0d6837a010358a7b02a533a9825e39307e2f78001fa50b8b254a10169d791`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=774958d29b5719c9120359ca77d90a5e91abd2ee6a9092b4441d92a043618c2c MINIPY_CYCLE=185 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/native.cjs patches/numeric.cjs patches/unwind.cjs
```

# C185 / Round 222 repair notes

R221 baseline: 288/300 exact, eight terminal errors and four output mismatches. Frozen sources and CPython expectations unchanged.

- G009/O028/O048: native min accepts evaluated starred arguments; duplicate mapping keywords fail before value lookup or metaclass invocation; a retained static callable survives super lookup and consecutive call trailers without an injected receiver.
- N008/O041: reflected subtraction receives the actual native list, and dict-keys union snapshots the left keys just before RHS iteration while its original view stays live.
- N010/N012: reflected float subtype decline falls back to native arithmetic; round keeps the actual mutable argument through the key callback.
- N029/O015: bytes indexing coerces the actual index once; saved dict.values carries the genuine dictionary receiver and returns a live view.
- S024/S041/V028: starred yield targets can unwind, a missing delegated send names the attribute, and except* clears its closure target at handler exit without clearing an independently saved subgroup.

Isolated compiled runs matched all 12 untouched originals and 190/192 paired controls. Two existing cases remain outside the passing count: two-level native send forwarding and the explicit-global except* target.
