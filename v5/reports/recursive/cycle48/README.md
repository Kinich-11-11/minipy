# MiniPy 递归改进 · 第 48 轮

[下载 SB3](../../../../MiniPy_v5.4_round85_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_48_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`4b25e1a2f4795bade57cb7a018a2c78f5bc7935a`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 296 | 300 |
| 运行报错 | 3 | 0 |
| 输出不同 | 1 | 0 |

从未通过到逐行一致：4 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`dca100abcccd1f691a97e87a5d50fc27e8badb7392ad6a8bbe19bce697e530f2`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=d1046e7f0f35e8934909de9a3b171c6a57ff77732978676bb58a2e8b46a2ad2b MINIPY_CYCLE=48 node build.cjs BASE.sb3 OUT.sb3 patches/dict_alias.cjs patches/kwargs_alias.cjs patches/reflected_add.cjs patches/tuple_index.cjs
```

### Object subscription augmented list assignment (C48-O-004)

The original retained aliases through __missing__ and setdefault until a list was written via an augmented object subscript. Preserve the captured list reference in supported in-place operations and write it through the normal setter. Preserve indexed mutable defaults in native dict.setdefault. The original and 59/61 focused controls pass; two existing callback/global-list alias controls remain out of scope.

### Reflected addition priority (C48-O-025)

Object/object addition compares the effective class slots and gives a strict right subclass's distinct __radd__ override priority. Preserve normal order and NotImplemented fallback otherwise. The original and all 84 focused controls pass. This is not a blanket rewrite of other numeric operators.

### Keyword argument value identity (C48-O-046)

Ordinary user-function and method **kwargs collection retains mutable arguments' reference cells while allocating independent cells for fresh temporaries, and clears stale metadata at keyword and dict-literal boundaries. The original and 92/93 focused controls pass. Pre-existing custom mapping materialization identity loss was not changed.

### Tuple instance index method (C48-V-012)

Tuple instances expose a callable, correctly bound index, including as sorted's key and with optional bounds. The unchanged original and 72 focused controls pass. Class-level unbound tuple.index and bound tuple.count are not included.
