# MiniPy 递归改进 · 第 05 轮

[下载 SB3](../../../../MiniPy_v5.4_round42_turtle.sb3) · [源码和验证包](MiniPy_Recursive_Cycle_05_sources_and_evidence.zip)

对照 CPython 3.12.16，在 TurboWarp VM 2.1.46 编译模式下执行 300 个冻结的原程序（六个方向各 50 例）。基线提交：`e190506fa83dd28a0b17173c5a0cd15e1a555549`。

| 状态 | 基线 | 复测 |
|---|---:|---:|
| 逐行一致 | 280 | 300 |
| 运行报错 | 20 | 0 |

从未通过到逐行一致：20 例。未修改冻结的 Python 原程序或预期输出。
旧例回归抽测：754/754 严格通过，无已通过用例回退。
仍未通过：0 例。

SB3 SHA-256：`9050dd74e1f64a04f1845afdf35e541c3704c8a6d9400b9692ef004b5638e8c8`。

重建方式（在解压根目录，以本轮基线 SB3 为输入）：
```sh
MINIPY_BASE_SHA256=9131b5faf5afca02bd5d142de924f977e738f88d025210135bfce285457509c7 MINIPY_CYCLE=05 node build.cjs BASE.sb3 OUT.sb3 patches/G-set-elements.cjs patches/G-subclass-init.cjs patches/bind-methods.cjs patches/class-postfix.cjs patches/comparison-frame.cjs patches/formal-mutation.cjs patches/inherited-owner.cjs patches/live-class-values.cjs patches/range-delimiters.cjs patches/range-unpack.cjs patches/setattr.cjs
```

## 修复概要

| 原例 | 修复 |
|---|---|
| G017 | 列表字面量及切片写回保留集合对象引用，而不是复制集合快照。 |
| G029 | 优化的 range 循环忽略下标括号内的逗号，不把多维下标误拆成参数。 |
| G041 | 嵌套比较链保存并恢复外层链的操作数状态。 |
| V009 | 函数形参的容器变动不会错误写回调用者的同名局部变量。 |
| O002 | 在描述符命名后、类装饰器运行前调用继承的子类初始化钩子。 |
| O005、O006、O010 | 类属性按继承顺序实时查找；从继承属性修改共享容器时写回声明处，而不是复制给子类或实例。 |
| O009、O030 | 支持对求值结果为类的表达式继续调用，如 `type(self)(...)`。 |
| O012、O013、O017、O018、O019 | 绑定方法保留函数和接收者身份，支持本轮覆盖的函数绑定、类方法读取和回调场景。 |
| O029 | range 支持展开位于参数开头的可迭代对象。 |
| O046–O049 | 属性赋值按用户定义的属性设置方法分派，显式调用基础实现可避开递归，保留异常传播与单次求值。 |

替换掉早期出现继承容器写回退化的候选；另保留 32 项定向对照覆盖共享值、继承链和显式重新绑定。回归对照按源码去重并排除本轮原例。范围外的既有限制未作为已修复用例计入。
