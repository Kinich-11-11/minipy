# MiniPy 递归改进 · 第 18 轮

[下载 SB3](../../../../MiniPy_v5.4_round55_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_18_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`834a7a39ca736ca922670817ef06fdd3f32aeac7`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 297 | 300 |
| 运行报错 | 3 | 0 |

从未通过到逐行一致：3 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：100/100 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`900c16c4d1ce76d697385957f8b78655e6457e6bf5dc3b343e6df885db1a476d`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=f79497d9011f986ef0c013766bf3dea6209d95fc0d32b1395cb06d91d2cf163e MINIPY_CYCLE=18 node build.cjs BASE.sb3 OUT.sb3 patches/o025_dict_subclass.cjs patches/o_mapping_dict.cjs patches/s_singleton_names.cjs
```

- C18-S-019：按大小写精确识别 True、False、None，避免 Scratch 把变量 true 当作 Python 常量。
- C18-O-025：支持以 dict 为首个声明基类的子类及常用字典方法，验证 __missing__ 和逐实例存储。这不是完整的 CPython 字典子类、底层存储及多继承语义实现。
- C18-O-028：dict(obj) 优先按 keys() 和下标读值；否则经用户迭代器或索引协议逐个读取键值对，维护插入顺序和提前报错行为。
- 以上均以冻结的原程序及 CPython 输出验证，未修改测试程序或期望值。
