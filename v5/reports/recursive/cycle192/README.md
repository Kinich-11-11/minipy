# MiniPy 递归改进 · 第 192 轮

[下载 SB3](../../../../MiniPy_v5.4_round229_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_192_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`f1daabaf8d51cb19be407b97d969d1391c7729a0`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 287 | 300 |
| 运行报错 | 10 | 0 |
| 输出不同 | 3 | 0 |

从未通过到逐行一致：13 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`e33da51548e5d03e5dbdf00ae326dffd96bde8f3e8e810c616095e1aca7a51a8`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=1cee26fe7121a91abf02518c4cc21524237262407cfb1e8711c7c61ded19cd7e MINIPY_CYCLE=192 node build.cjs BASE.sb3 OUT.sb3 patches/calls.cjs patches/container.cjs patches/generators.cjs patches/iteration.cjs patches/native.cjs patches/unwind.cjs
```

# C192 / Round 229 repair notes

R228 baseline: 287/300 exact, 10 terminal errors and 3 output mismatches. No incomplete originals. The original programs and CPython expectations stayed frozen.

- N016/P035: preserve integer-subtype reflected subtraction priority, then use native integer backing after decline; expose the inherited real value without losing explicit conversion side effects.
- O007/P028/P037: support direct deletion via the defining slot descriptor; a reversed user sequence obtains its length hint at starred consumption; bytes consumes and indexes one item at a time, stopping at the first invalid byte.
- O025/O044: the native dictionary expansion path applies only when the dictionary subtype actually uses the built-in iteration slot. Capture the actual native operand for a reflected matrix method, so its returned mapping does not carry a detached list.
- O031/V008: class aliases use the same metaclass descriptor precedence as class names; class patterns gather all selected attributes, retaining identities, before checking nested patterns.
- V031/V047: freeze the actual subscript receiver before a yielded index, then read its old item after the index arrives. The bounded eager async-list element path preserves the object returned by a callable whose await completes immediately.
- V021/V040: a setter error in a with target is handled by the already active exit method without entering the body. A genuinely suspending async exit retains its original binding and pending return or exception, including correct inner/outer cleanup on close and throw.

All thirteen unchanged programs matched in independent compiled TurboWarp sessions. The older saved inherited classmethod binding limitation was reproduced unchanged on R228 and not counted as repaired. The async changes do not claim general event-loop or nested async-comprehension support.
