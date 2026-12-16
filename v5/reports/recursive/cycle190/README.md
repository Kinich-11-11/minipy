# MiniPy 递归改进 · 第 190 轮

[下载 SB3](../../../../MiniPy_v5.4_round227_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_190_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`6c43be0794b7491de085a15271521bd5fd707bf8`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 288 | 300 |
| 运行报错 | 10 | 0 |
| 输出不同 | 2 | 0 |

从未通过到逐行一致：12 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`95d7a163508173ff3e0c56adb26510e533b4600712a1e6bf7e704d29ea804e36`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=85d0e8e3ee3cfea29c9bdd57e31ddeed715496246f3bcb15677e14950695d876 MINIPY_CYCLE=190 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C190 / Round 227 repair notes

R226 baseline: 288/300 exact, 10 terminal errors, and 2 output mismatches. No incomplete originals. All source programs and CPython expectations stayed frozen.

- G008/S046: advanced starred unpacking works in comprehension row binding and stages custom sequence reads before subscript stores. The graph/knapsack original also reaches reflected set intersection again.
- O003/O035/V030: descriptor setters on in-place multiply receive the actual mutable result; saved native list length reads the temporarily detached list during sort callbacks; dynamic formatting computes the spec before calling the descriptor-backed format hook.
- O018/V027: retain the bound native receiver through prepared class namespace publication, deletion and metaclass fallback. A sole awaited keyword argument uses the existing suspended-call mechanism and does not invoke the callable after an argument failure.
- V003: consume a real generator one item at a time before binding/filtering the eager comprehension, rather than draining all state changes first. The unchanged C188-O-034 witness still yields the enclosing walrus value.
- P011/V036/V037: typed delegation supports nested target unpack without trimming its lowered target twice. Ordinary await subscript assignment locates its receiver after resumption; augmented assignment retains its receiver, index and initial value from before suspension.
- S001: a bounded nominal check uses the existing parent path for uniquely registered built-in lookup exceptions. It repairs context suppression in the original without changing unwinding or global MRO. The broader preliminary patch was rejected because it regressed independent class redefinition/shadowing controls.

All twelve unchanged originals matched in isolated compiled TurboWarp runs. Supplementary paired controls matched in scope; existing failures in positional-await and bound-native introspection, identity through some enumerate/yield paths, and wider class inheritance/redefinition were kept separate from the original-program pass counts. No full asyncio or general class MRO support is claimed.
