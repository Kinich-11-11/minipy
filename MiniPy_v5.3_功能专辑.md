# MiniPy v5.3 支持功能专辑

> **定位**：这不是“快速上手”，而是一本按功能主题编排的**支持能力手册**。它系统回答三件事：MiniPy 到底支持什么、怎么写、边界在哪里。
>
> **基准**：根目录的 `MiniPy_v5.3.sb3`。语言核心与 v5.2 相同；v5.3 主要更新了 30 个 DEMO 与 HELP。版本、构建和验证细节见 [`MiniPy_v5.3_介绍.md`](MiniPy_v5.3_介绍.md) 与 [`MiniPy_v5.3_更新说明.md`](MiniPy_v5.3_更新说明.md)。
>
> **读法**：第 1–12 章对应 v5.3 的 12 个 DEMO 功能组；每章按“定位 → 语法/API → 示例 → 边界 → 对应 DEMO”展开。第 13 章汇总运行限制与 CPython 差异，第 14 章给出 30 个 DEMO 的索引。

---

## 阅读指南

### 图例

| 标记 | 含义 |
|---|---|
| ✅ | 常规写法可用，结果通常与 CPython 一致 |
| ⚠️ | 可用，但有明确边界、性能限制或与 CPython 不同的地方 |
| ❌ | 不支持，通常会报错或行为不可用 |

“支持”指 v5.3 的实测范围，不表示 CPython 全量兼容。示例输出按控制台逻辑行展示；实际控制台每行 26 列，长行会自动折行。

### 12 章地图

| 章 | 主题 | 对应 DEMO |
|---:|---|---|
| 1 | 基础语法与运算 | 1–2 |
| 2 | 数字与类型 | 3–4 |
| 3 | 字符串与格式化 | 5–6 |
| 4 | 列表与元组 | 7–8 |
| 5 | 字典与集合 | 9–10 |
| 6 | 控制流与推导式 | 11–12 |
| 7 | 函数与闭包 | 13–14 |
| 8 | 类与继承 | 15–16 |
| 9 | 异常处理 | 17–18 |
| 10 | 生成器与迭代器 | 19–20 |
| 11 | 内建函数与算法 | 21–22 |
| 12 | 模块与输入输出 | 23–24 |

25–30 是六个混合大程序，分别覆盖成绩报告、文本分析、银行系统、矩阵、收银台模拟和表达式求值。

---

# 第 1 章 基础语法与运算

## 1.1 源文本模型

| 能力 | 等级 | 说明 |
|---|---|---|
| 注释 | ✅ | `#` 整行注释、行尾注释 |
| 空行 | ✅ | 空行不参与缩进配对 |
| 缩进 | ✅ | 同一块内 2/3/4/6/8 空格均可；TAB 也可；TAB 与空格混用不报 `TabError` |
| 续行 | ✅ | 反斜杠续行；括号/方括号/花括号内跨行 |
| 单行 suite | ✅ | `if x: print(1)`、`for i in range(3): print(i)` |
| 分号 | ✅ | 顶层一行多条语句：`a = 1; b = 2` |
| 标识符/数字 | ⚠️ | 必须是 ASCII；字符串和注释可以含 Unicode |
| 行/值上限 | ⚠️ | 1000 行、2000 字符/行、16384 字符/值 |

MiniPy 在 RUN 前把编辑器 `Code` 复制到内部工作副本 `Src267`，续行合并、单行 suite 拆分、分号拆分都只改工作副本，**不会改写编辑器里的源码**。

## 1.2 语句骨架

| 语句 | 等级 | 说明 |
|---|---|---|
| 赋值 | ✅ | `x = 1`、链式 `a = b = 0`、多重 `a, b = 1, 2` |
| 条件 | ✅ | `if` / `elif` / `else`，支持单行 |
| 循环 | ✅ | `while`、`for ... in ...`、`break`、`continue`、`pass` |
| 循环 else | ✅ | `for/else`、`while/else` |
| 条件表达式 | ✅ | `a if c else b` |
| 打印 | ✅ | `print(...)`，支持 `sep=`、`end=`、`*` 展开 |

## 1.3 运算符

| 类别 | 运算符 | 说明 |
|---|---|---|
| 算术 | `+ - * / // % **` | `//` 向下取整，`%` 符号跟随除数 |
| 一元 | `+ - ~` | `~` 按二补数 |
| 比较 | `== != < <= > >=` | 支持链式比较 `1 < 2 < 3` |
| 逻辑 | `and or not` | 短路并返回操作数 |
| 成员 | `in` / `not in` | 字符串、列表、元组、字典、集合、视图 |
| 身份 | `is` / `is not` | 判断同一对象，不按内容 |
| 位运算 | `& | ^ << >>` | 支持负数与布尔操作数 |
| 增强赋值 | `+= -= *= /= %= **= //=` | 也支持 `&= |= ^= <<= >>=` |
| 序列/容器 | `+ *`、`| & - ^` | 列表/元组/字符串、字典合并、集合运算 |

**优先级（由高到低，常用部分）**：

```text
**  →  一元 + - ~  →  * / // %  →  + -  →  << >>  →  &  →  ^  →  |  →  比较/in/is  →  not  →  and  →  or  →  if/else
```

## 1.4 示例

```python
x = 7
y = 3
print(x + y, x > y)
for i in range(3):
    print(i)
print('yes' if x > y else 'no')
print(1 < x < 10, x in [3, 7, 9])
```

输出：

```text
10 True
0
1
2
yes
True True
```

## 1.5 边界

- ❌ 海象运算符 `:=`：`SyntaxError: expression`。
- ❌ `match` 模式匹配、`async/await`：不支持。
- ❌ 类型注解 `x: int = 3`：`SyntaxError: expression`。
- ⚠️ 位运算大整数受内部宽度/实现路径影响；常见范围可用，极端值应实测。
- ⚠️ 递归深度、表达式深度、步数都有上限，见第 13 章。

## 对应 DEMO

- DEMO 1：Flow and decisions
- DEMO 2：Operators and bits

---

# 第 2 章 数字与类型

## 2.1 类型总表

| 类型 | 等级 | 字面量/构造 | 说明 |
|---|---|---|---|
| `None` | ✅ | `None` | 单例 |
| `bool` | ✅ | `True` / `False` | `bool` 是 `int` 的子类 |
| `int` | ✅ | `42`、`0x2a`、`0b1010`、`0o52` | 支持大整数 |
| `float` | ✅ | `3.5`、`1e-5`、`inf`、`nan` | 双精度浮点 |
| `complex` | ✅ | `1 + 2j`、`complex(1, 2)` | `.real` / `.imag` / `abs()` |
| `str` | ✅ | `'x'`、`"x"`、三引号 | Unicode 字符串 |
| `list` | ✅ | `[1, 2]` | 可变、有别名语义 |
| `tuple` | ✅ | `(1, 2)`、`1, 2` | 不可变 |
| `dict` | ✅ | `{'a': 1}` | 插入序 |
| `set` / `frozenset` | ✅ | `{1, 2}`、`frozenset([1, 2])` | 去重、集合运算 |

## 2.2 数字语义

- **大整数**：`2 ** 1000`、`fact(30)` 可精确计算；`2 ** 53 + 1` 不再像旧版那样失真。
- **浮点**：`0.1 + 0.2` 与 CPython 一样是 `0.30000000000000004`；`1e16`、`1e-05` 等排版按常见 CPython 形式。
- **复数**：`1 + 2j`、`complex(3, 4)`、`z.real`、`z.imag`、`z.conjugate()`、`cmath` 模块。
- **除法**：`7 / 2` 是浮点，`7 // 2` 是整数，`-7 // 2 == -4`、`-7 % 2 == 1`。
- **舍入**：`round(2.5) == 2`、`round(3.5) == 4`，银行家舍入。

## 2.3 类型判断与转换

```python
print(type(1), type(1.5), type('x'))
print(isinstance(True, int), issubclass(bool, int))
print(int('42'), int('ff', 16), float('2.5'))
print(str(42) + '!', bool(0), bool([1]))
print(complex(1, 2))
```

输出：

```text
<class 'int'> <class 'float'> <class 'str'>
True True
42 255 2.5
42! False True
(1+2j)
```

## 2.4 边界

- ❌ `bytes` / `bytearray`：`NameError`。
- ❌ `object`、`id()`：`NameError`；`isinstance(x, object)` 也不可用。
- ❌ `format()` 内建：不支持；`.format` 方法、f-string、`%` 正常。
- ⚠️ `chr()` 只接受可打印 ASCII 32–126；`ord()` 支持 Unicode 码点。
- ⚠️ `getattr`/`hasattr` 对用户对象属性可用，但对 `'abc'.upper` 这类内建类型方法不保证。

## 对应 DEMO

- DEMO 3：Big integers and floats
- DEMO 4：Types and conversions

---

# 第 3 章 字符串与格式化

## 3.1 字面量与转义

| 能力 | 等级 | 说明 |
|---|---|---|
| 单/双引号 | ✅ | `'abc'`、`"abc"` |
| 三引号 | ✅ | 多行字符串 |
| 常用转义 | ✅ | `\n`、`\t`、`\r`、`\\`、`\'`、`\"`、`\xNN` |
| Unicode 直接写入 | ✅ | 字符串和注释里可直接写 Unicode |
| `\uNNNN` | ❌ | 不展开，按字面反斜杠 + `u` 处理 |
| `chr()` 构造 | ⚠️ | 只支持 32–126 |

## 3.2 下标、切片与运算符

```python
s = 'MiniPy'
print(s[0], s[-1], s[1:4], s[::-1])
print(s + '!', s * 2, 'Py' in s)
```

输出：

```text
M y ini yPiniM
MiniPy! MiniPyMiniPy True
```

## 3.3 常用方法

| 类别 | 方法 | 等级 |
|---|---|---|
| 大小写 | `upper`、`lower`、`title`、`capitalize`、`swapcase`、`casefold` | ✅ |
| 修剪/填充 | `strip`、`lstrip`、`rstrip`、`ljust`、`rjust`、`center`、`zfill`、`expandtabs` | ✅ |
| 查找/替换 | `find`、`rfind`、`index`、`rindex`、`count`、`replace`、`startswith`、`endswith` | ✅ |
| 切分/连接 | `split`、`rsplit`、`splitlines`、`join`、`partition`、`rpartition` | ✅ |
| 判断 | `isdigit`、`isalpha`、`isalnum`、`isupper`、`islower`、`isspace` | ✅ |
| 前后缀 | `removeprefix`、`removesuffix` | ✅ |
| 其他判断 | `istitle` 等少数 | ⚠️ 未覆盖 |

`find/rfind/index/rindex/count` 支持 `start`/`end`；`split` 支持 `sep`/`maxsplit`；`replace` 支持 `count`；`join` 接受列表/元组/字符串/集合/字典键。

## 3.4 `%` 格式化

```python
print('%s v%d' % ('MiniPy', 3))
print('%05d %+d %8.3f' % (42, 7, 3.14159))
print('%x %o %e' % (255, 8, 1234.5))
print('%(a)s=%(b)d' % {'a': 'x', 'b': 3})
```

支持常见转换符、宽度、精度、`*` 从实参取宽度、符号/补零/左对齐、映射键形式。非法转换符会报 `ValueError`，多余实参报 `TypeError`。

## 3.5 `.format`

```python
print('{} {}'.format(1, 2))
print('{0} {1} {0}'.format('a', 'b'))
print('{a[1]} {b:.2f}'.format(a=[7, 8], b=3.14159))
print('{:*^7}'.format('ab'))
print('{:,}'.format(1234567))
```

支持位置/关键字字段、下标路径、嵌套规格、`!r/!s/!a`、对齐/填充、千分位 `,`/`_`、`#x/#b/#o`、百分比 `%`。

## 3.6 f-string

```python
name = 'MiniPy'
n = 7
x = 3.14159
print(f'{name} v{n}')
print(f'[{n:>3}] [{n:04}]')
print(f'{x:.2f} {x:>8.3f}')
print(f'{255:#06x} {1234567:,}')
print(f'{{literal}} {n * n}')
```

## 3.7 边界

- ❌ `format(1.5, '.2f')` 内建：不支持。
- ❌ `encode`、`translate`、`maketrans` 等未覆盖。
- ⚠️ `'\u4e2d'` 不会变成“中”；需要 Unicode 时直接写字符。
- ⚠️ 控制台只显示 ASCII 字形；Unicode 字符串仍在 `Output` 数据中，但屏幕显示可能不完整。

## 对应 DEMO

- DEMO 5：Text methods
- DEMO 6：Three format styles

---

# 第 4 章 列表与元组

## 4.1 列表

| 能力 | 等级 | 说明 |
|---|---|---|
| 字面量/嵌套 | ✅ | `[1, 2]`、`[[1], [2]]` |
| 下标/负下标 | ✅ | `a[0]`、`a[-1]` |
| 切片 | ✅ | `a[1:3]`、`a[::-1]` |
| 切片赋值/删除 | ✅ | `a[1:3] = [9]`、`del a[1:3]` |
| 拼接/重复 | ✅ | `a + b`、`a * 3` |
| 别名/浅复制 | ✅ | `b = a` 共享；`b = a[:]` 浅复制 |
| 嵌套写回 | ✅ | `a[0][1] = 9`、`a[0].append(2)` |

**列表方法**：

| 方法 | 说明 |
|---|---|
| `append`、`insert`、`extend` | 追加/插入/扩展 |
| `pop`、`remove`、`clear` | 删除 |
| `sort`、`reverse` | 排序/反转 |
| `index`、`count` | 查找/计数 |
| `copy` | 浅复制 |

## 4.2 元组

| 能力 | 等级 | 说明 |
|---|---|---|
| 字面量 | ✅ | `(1, 2)`、`1, 2` |
| 下标/切片 | ✅ | `t[0]`、`t[1:]`、`t[::-1]` |
| 拼接/重复 | ✅ | `t + (3,)`、`t * 2` |
| 方法 | ✅ | `index`、`count` |
| 解包 | ✅ | `a, b = t`、`for a, b in ...` |
| 星号目标 | ✅ | `a, *rest = ...`、`first, *mid, last = ...` |

## 4.3 解包与交换

```python
a, b = 1, 2
a, b = b, a
print(a, b)
head, *rest = [10, 20, 30, 40]
print(head, rest)
first, *mid, last = [1, 2, 3, 4]
print(first, mid, last)
```

输出：

```text
2 1
10 [20, 30, 40]
1 [2, 3] 4
```

## 4.4 别名与拷贝

```python
a = [1, 2]
b = a
b.append(3)
print(a)
c = a[:]
c.append(4)
print(a, c)
```

输出：

```text
[1, 2, 3]
[1, 2, 3] [1, 2, 3, 4]
```

## 4.5 边界

- ❌ 嵌套切片赋值 `a[0][0:1] = ...`：仍不支持；嵌套**下标**赋值可用。
- ❌ 列表字面量星号展开 `[*a, *b]`：不支持；调用点 `f(*a)` 可用。
- ⚠️ `list.sort()` 支持基本排序；`sorted(key=, reverse=)` 的完整能力见第 11 章。
- ⚠️ `for a, *r in ...` 可用；更复杂的嵌套星号解包需单独测试。

## 对应 DEMO

- DEMO 7：List methods and slices
- DEMO 8：Tuples and unpacking

---

# 第 5 章 字典与集合

## 5.1 字典

| 能力 | 等级 | 说明 |
|---|---|---|
| 字面量/嵌套 | ✅ | `{'a': 1}`、`{'a': {'b': 2}}` |
| 读/写/删除 | ✅ | `d[k]`、`d[k] = v`、`del d[k]` |
| 成员/长度/遍历 | ✅ | `k in d`、`len(d)`、`for k in d` |
| 方法 | ✅ | `get`、`pop`、`popitem`、`update`、`setdefault`、`copy`、`clear` |
| 视图 | ⚠️ | `keys/values/items` 是实时视图；直接消费正常，`repr` 仍是列表样式 |
| 合并 | ✅ | `d1 | d2`、`d1 |= d2` |
| 推导式 | ✅ | `{k: v for ...}` |

**键序与相等**：

- 插入序保持；
- 重复键保留首次位置、最后一次值；
- `==` 不看键顺序，按内容比较。

## 5.2 视图

```python
d = {'a': 1}
v = d.values()
d['b'] = 2
print(v)
print(list(v))
print([x * 2 for x in v])
```

输出：

```text
dict_values([1, 2])
[1, 2]
[2, 4]
```

视图是实时的：持有 `v` 后修改字典，`v` 能看到变化。`print(d.keys())`、`for`、`in`、`len`、`sorted`、`sum`、推导式和部分集合运算可用。

## 5.3 集合与 frozenset

| 能力 | 等级 | 说明 |
|---|---|---|
| 字面量/推导式 | ✅ | `{1, 2}`、`{x for x in ...}` |
| 增删 | ✅ | `add`、`remove`、`discard`、`clear` |
| 集合运算 | ✅ | `| & - ^`、`union`、`intersection`、`difference`、`symmetric_difference` |
| 关系 | ✅ | `issubset`、`issuperset`、`isdisjoint` |
| 不可变集合 | ✅ | `frozenset([1, 2])` |
| 空集合 | ✅ | `set()` |

## 5.4 边界

- ❌ `dict.fromkeys()`：未覆盖。
- ❌ `collections.namedtuple`：未覆盖。
- ⚠️ `repr(d.keys())` / `str(d.keys())` 返回 `['a']` 这类列表样式，不是 `dict_keys([...])`。
- ⚠️ 视图迭代器生命周期、迭代期间改变大小仍有边界；不要边遍历视图边修改字典。
- ⚠️ 集合打印顺序按插入序，不是 CPython 的哈希序；相等/子集按内容比较。

## 对应 DEMO

- DEMO 9：Dictionary methods
- DEMO 10：Sets and frozensets

---

# 第 6 章 控制流与推导式

## 6.1 条件与循环

| 能力 | 等级 | 说明 |
|---|---|---|
| `if/elif/else` | ✅ | 支持单行 suite |
| `while` | ✅ | 支持 `else` |
| `for ... in ...` | ✅ | 列表、元组、字符串、字典、集合、视图、生成器、迭代器 |
| `break` / `continue` / `pass` | ✅ | 循环控制 |
| 循环 `else` | ✅ | `break` 时跳过 `else` |
| 嵌套循环 | ✅ | 任意层数，受步数/深度限制 |

## 6.2 推导式

| 形式 | 示例 |
|---|---|
| 列表 | `[x * x for x in xs if x % 2]` |
| 字典 | `{k: v for k, v in d.items()}` |
| 集合 | `{x % 3 for x in xs}` |
| 多子句 | `[(x, y) for x in xs for y in ys if x != y]` |
| 嵌套 | `[[r * 3 + c for c in range(3)] for r in range(2)]` |
| 生成器表达式 | `(x * 2 for x in xs)` |

## 6.3 示例

```python
total = 0
for i in range(5):
    if i == 2:
        continue
    if i == 4:
        break
    total += i
else:
    print('never')
print(total)
print([x * x for x in range(5) if x % 2])
print({c: len(c) for c in ['py', 'vm']})
```

输出：

```text
4
[1, 9]
{'py': 2, 'vm': 2}
```

> 这里 `break` 让 `for/else` 的 `else` 不执行；`total` 是 0+1+3=4。

## 6.4 边界

- ⚠️ 推导式变量不外泄；但不要依赖它在推导式外的值。
- ⚠️ 大循环可能触发步数上限；`STEP`/`SPEED` 可用于观察，不能突破上限。
- ⚠️ `range()` 是立即求值的列表，不是惰性 range 对象（见第 10 章）。

## 对应 DEMO

- DEMO 11：Loop control
- DEMO 12：Comprehensions

---

# 第 7 章 函数与闭包

## 7.1 定义与参数

| 能力 | 等级 | 说明 |
|---|---|---|
| `def` / `return` | ✅ | 单值/多值返回 |
| 位置参数 | ✅ | `f(1, 2)` |
| 默认参数 | ✅ | `def f(a, b=2)` |
| 关键字参数 | ✅ | `f(1, c=9)` |
| `*args` / `**kwargs` | ✅ | `def f(*a, **k)` |
| 仅位置 `/` | ✅ | `def f(a, /, b)` |
| 仅关键字 `*` | ✅ | `def f(*, a)` |
| 调用点展开 | ✅ | `f(*xs)`、`f(**d)` |
| 默认值共享 | ✅ | `def f(b=[])` 的默认列表在调用间复用，与 CPython 一致 |

## 7.2 作用域

- `global`：在函数内声明全局变量；
- `nonlocal`：在闭包内修改外层函数变量；
- 嵌套 `def` 形成闭包；
- 递归函数可用，但受递归深度 512 限制。

## 7.3 lambda 与装饰器

```python
add = lambda a, b: a + b
print(add(2, 3))

def deco(fn):
    def wrapper(x):
        return fn(x) + 1
    return wrapper

@deco
def twice(x):
    return x * 2
print(twice(5))
```

输出：

```text
5
11
```

`@property`、`@classmethod` 也可用；带参数的装饰器工厂 `@deco(10)`、`@staticmethod` 当前不支持。

## 7.4 示例：参数组合

```python
def f(a, b=2, *args, c=3, **kw):
    return a, b, args, c, kw

print(f(1, 4, 5, 6, c=7, d=8))
```

输出：

```text
(1, 4, (5, 6), 7, {'d': 8})
```

## 7.5 边界

- ❌ `async def` / `await`。
- ❌ 带参数装饰器工厂、`@staticmethod`。
- ⚠️ 递归深度 512；表达式深度 768。
- ⚠️ 默认参数在定义时求值；可变默认值共享，这是 Python 语义，不是 bug。

## 对应 DEMO

- DEMO 13：Arguments and recursion
- DEMO 14：Closures and decorators

---

# 第 8 章 类与继承

## 8.1 类基础

| 能力 | 等级 | 说明 |
|---|---|---|
| `class` | ✅ | 类定义 |
| `__init__` | ✅ | 构造实例 |
| 实例属性 | ✅ | `self.x = x` |
| 类属性 | ✅ | `class C: n = 1` |
| 方法/`self` | ✅ | 绑定方法 |
| `@property` | ✅ | 只读属性 |
| `@classmethod` | ✅ | 类方法 |

## 8.2 继承

| 能力 | 等级 | 说明 |
|---|---|---|
| 单继承 | ✅ | `class B(A)` |
| 多继承 | ✅ | `class C(A, B)` |
| C3 线性化 | ✅ | `ClsMro` / `super()` |
| `super()` | ✅ | 沿 MRO 找下一个 |
| 显式父类调用 | ✅ | `A.method(self)` |
| `isinstance` / `issubclass` | ✅ | 用户类、内建类型、类型元组 |

## 8.3 特殊方法

| 方法 | 用途 | 等级 |
|---|---|---|
| `__str__` / `__repr__` | 打印/表示 | ✅ |
| `__len__` | `len(x)` | ✅ |
| `__getitem__` | `x[i]` / 切片 | ✅ |
| `__add__` / `__eq__` / `__lt__` | 运算符/比较 | ✅ |
| `__bool__` | `bool(x)` | ✅ |
| `__call__` | `x(...)` | ✅ |
| `__iter__` / `__next__` | 迭代协议 | ✅ |
| `__enter__` / `__exit__` | `with` | ✅ |

## 8.4 示例

```python
class Point:
    kind = 'point'
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def norm2(self):
        return self.x * self.x + self.y * self.y
    def __str__(self):
        return 'Point(' + str(self.x) + ', ' + str(self.y) + ')'
    def __len__(self):
        return 2
    def __getitem__(self, i):
        return self.x if i == 0 else self.y

p = Point(3, 4)
print(p, p.norm2())
print(len(p), p[0], p[1], p.kind)
```

输出：

```text
Point(3, 4) 25
2 3 4 point
```

## 8.5 边界

- ❌ `object` / `id()`、`namedtuple`、`dataclass`、`__slots__` 未覆盖。
- ❌ `@staticmethod`、带参数装饰器工厂。
- ⚠️ `type(x)` 返回完整 `<class '...'>`；`type(x).__name__` 可用。
- ⚠️ 多继承按 C3；复杂菱形请用小例子验证方法解析顺序。

## 对应 DEMO

- DEMO 15：Class basics
- DEMO 16：Inheritance and MRO

---

# 第 9 章 异常处理

## 9.1 异常层次

常用内建异常：`Exception`、`ValueError`、`TypeError`、`NameError`、`IndexError`、`KeyError`、`ZeroDivisionError`、`RuntimeError`、`AssertionError`、`StopIteration`、`ImportError`、`SyntaxError`、`AttributeError` 等。

## 9.2 语句

| 能力 | 等级 | 说明 |
|---|---|---|
| `try/except` | ✅ | 多个 `except` 按顺序匹配 |
| `else` | ✅ | 无异常时执行 |
| `finally` | ✅ | 正常/异常/return/break/continue 都执行 |
| 元组子句 | ✅ | `except (ValueError, KeyError) as e:` |
| `raise` | ✅ | `raise E('msg')`、裸 `raise` 重抛 |
| `raise ... from ...` | ✅ | 设置 `__cause__` |
| 自定义异常 | ✅ | `class MyErr(Exception): ...` |
| 异常组 | ✅ | `ExceptionGroup` / `BaseExceptionGroup` / `except*` |
| `assert` | ✅ | 可带消息 |

## 9.3 示例

```python
try:
    1 / 0
except ZeroDivisionError as e:
    print('caught:', e)
finally:
    print('done')

try:
    raise ExceptionGroup('group', [ValueError('v'), TypeError('t')])
except* ValueError as e:
    print('value', len(e.exceptions))
except* TypeError as e:
    print('type', len(e.exceptions))
```

输出：

```text
caught: division by zero
done
value 1
type 1
```

## 9.4 异常对象

- `e.args` 可用；
- `e.__cause__` 可用（配合 `raise ... from`）；
- `print(e)` 通常只显示消息；
- 未捕获异常在控制台显示 `Line N: ...`。

## 9.5 边界

- ⚠️ 异常消息尽量对齐 CPython，但不是每一条都逐字一致。
- ⚠️ 自定义异常类的构造/属性支持有限；`e.args` 可用，更多属性不一定有。
- ❌ 异常组嵌套/派生组的复杂语义未做全量覆盖。

## 对应 DEMO

- DEMO 17：Try and custom errors
- DEMO 18：Groups and context

---

# 第 10 章 生成器与迭代器

## 10.1 生成器函数

| 能力 | 等级 | 说明 |
|---|---|---|
| `yield` | ✅ | 逐个产出 |
| `yield from` | ✅ | 委托给子迭代器 |
| `yield a, b` | ✅ | 产出元组 |
| `next(g)` | ✅ | 取下一个 |
| `g.send(v)` | ✅ | 发送值并恢复 |
| `g.throw(...)` | ✅ | 在挂起点抛异常 |
| `g.close()` | ✅ | 关闭生成器，执行 `finally` |
| `StopIteration.value` | ✅ | 生成器返回值 |

## 10.2 示例

```python
def squares(n):
    for i in range(n):
        yield i * i

print(list(squares(4)))
print(sum(squares(4)))

def stock():
    total = 0
    while True:
        item = yield total
        if item is None:
            break
        total += item

s = stock()
print(next(s))
print(s.send(5))
print(s.send(7))
s.close()
```

输出：

```text
[0, 1, 4, 9]
14
0
5
12
```

## 10.3 迭代器工具

| 工具 | 等级 | 语义 |
|---|---|---|
| `iter` / `next` | ✅ | 迭代协议 |
| `zip` | ✅ | 一次性迭代器 |
| `map` | ✅ | 一次性迭代器 |
| `filter` | ✅ | 一次性迭代器 |
| `enumerate` | ✅ | 一次性迭代器，可带起始值 |
| `reversed` | ⚠️ | 返回列表 |
| `range` | ⚠️ | 立即求值成列表 |
| 生成器表达式 | ✅ | 立即求值成列表 |

```python
z = zip([1, 2], ['a', 'b'])
print(list(z))
print(list(z))
print(list(range(1, 6, 2)))
```

输出：

```text
[(1, 'a'), (2, 'b')]
[]
[1, 3, 5]
```

## 10.4 自定义迭代器

```python
class Countdown:
    def __init__(self, n):
        self.n = n
    def __iter__(self):
        return self
    def __next__(self):
        if self.n <= 0:
            raise StopIteration
        self.n -= 1
        return self.n

print(list(Countdown(3)))
```

输出：

```text
[2, 1, 0]
```

## 10.5 边界

- ⚠️ `zip/map/filter/enumerate` 是一次性迭代器；第二次 `list()` 为空。
- ⚠️ `range()` 不是惰性对象；`print(range(3))` 输出 `[0, 1, 2]`。
- ⚠️ `reversed()` 返回列表，不是 `list_reverseiterator`。
- ⚠️ 生成器/视图在迭代期间被修改时，行为有边界；不要依赖未定义顺序。

## 对应 DEMO

- DEMO 19：Yield and send
- DEMO 20：Iterator tools

---

# 第 11 章 内建函数与算法

## 11.1 内建函数总表

| 分组 | 函数 | 等级 |
|---|---|---|
| 输入输出 | `print`（`sep/end/*`）、`input` | ✅ |
| 类型/构造 | `bool`、`int`、`float`、`complex`、`str`、`list`、`tuple`、`dict`、`set`、`frozenset`、`type` | ✅ |
| 数值 | `abs`、`round`、`pow`、`divmod`、`min`、`max`、`sum` | ✅ |
| 序列/迭代 | `len`、`range`、`enumerate`、`zip`、`map`、`filter`、`reversed`、`sorted`、`iter`、`next`、`any`、`all` | ✅ |
| 对象/内省 | `isinstance`、`issubclass`、`getattr`、`setattr`、`hasattr`、`callable`、`hash`、`repr` | ✅ / ⚠️ |
| 字符/进制 | `chr`、`ord`、`bin`、`hex`、`oct` | ✅ / ⚠️ |
| 异常类 | `Exception` 等内建异常 | ✅ |

**细节**：

- `min/max/sorted` 支持多个位置参数或单个可迭代对象，支持 `key=`；`sorted` 还支持 `reverse=`。
- `sum(xs, start)` 支持起始值。
- `enumerate(xs, start)` 支持起始值。
- `pow(a, b, mod)` 支持三参数模幂。
- `round` 采用银行家舍入。
- `chr` 只支持 32–126；`ord` 支持 Unicode 码点。
- `print(*xs)` 支持星号展开。
- `getattr/setattr/hasattr` 对用户对象属性可用；对 `'abc'.upper` 这类内建方法不保证。

## 11.2 不支持的内建

❌ `format()`、`bytes()`、`bytearray()`、`object()`、`id()`、`exec()`、`eval()`。

## 11.3 算法示例

```python
def bsearch(a, t):
    lo = 0
    hi = len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == t:
            return mid
        if a[mid] < t:
            lo = mid + 1
        else:
            hi = mid - 1
    return -1

def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

print(bsearch([1, 3, 5, 7, 9], 7))
print(gcd(48, 18))
print(sorted([3, 1, 2], key=lambda x: -x))
```

输出：

```text
3
6
[3, 2, 1]
```

## 11.4 边界

- ⚠️ `type(x)` 返回完整类形式，`type(x).__name__` 可用；`object`/`id` 不可用。
- ⚠️ `hash` 对常见不可变值可用；不要依赖哈希值的具体数字。
- ⚠️ `format()` 内建不支持，使用 `.format`/f-string/`%`。
- ⚠️ 算法性能受 Scratch VM 限制；大输入先做规模测试。

## 对应 DEMO

- DEMO 21：Builtins in action
- DEMO 22：Classic algorithms

---

# 第 12 章 模块与输入输出

## 12.1 导入形式

```python
import math
import math as m
from math import sqrt, pi
from collections import deque, Counter
```

`import os` 会报 `ImportError: no module named os`；没有文件、网络、第三方包。

## 12.2 模块总表

| 模块 | 主要能力 | 等级 |
|---|---|---|
| `math` | `pi/e`、`floor/ceil/trunc/fabs/sqrt/pow/exp/log/log10`、三角/反三角/双曲、`fmod/gcd/factorial/isclose` | ✅ / ⚠️ |
| `cmath` | 复数 `sqrt/phase/exp/log`、三角、极坐标 | ✅ |
| `time` | `time/time_ns/perf_counter/monotonic/process_time/sleep`、`gmtime/localtime/strftime/asctime/ctime` | ✅ |
| `datetime` | `date/datetime/timedelta`、`isoformat`、`weekday`、`strftime`、日期加减 | ✅ |
| `random` | `seed/random/randint/randrange/choice/choices/shuffle/sample/uniform/gauss/getrandbits` | ✅ |
| `statistics` | `mean/fmean/median/median_low/median_high/mode/multimode/stdev/pstdev/variance/pvariance/geometric_mean/harmonic_mean` | ✅ |
| `re` | `compile/match/search/fullmatch/findall/finditer/sub/split/group/groups` | ✅ |
| `collections` | `deque`、`Counter`（基本构造/下标） | ⚠️ |
| `functools` | `reduce` | ✅ |
| `itertools` | `accumulate`、`chain` | ✅ |
| `heapq` | `heapify`、`heappush`、`heappop` | ✅ |
| `json` | 基础 `dumps`/`loads` | ⚠️ |

**模块边界**：

- `math.comb/perm/lcm/prod/dist` 未覆盖；
- `collections.namedtuple`、`Counter.most_common()` 未覆盖；`Counter` 的 `print` 仍是对象形式；
- `json.dumps(..., separators=...)` 未覆盖；
- `random`/`time` 依赖运行环境，输出不保证跨运行恒定；演示时用固定种子或只打印排序/统计结果。

## 12.3 示例

```python
import math
import statistics
import datetime
import re
import json

print(round(math.pi, 4), math.gcd(12, 18))
print(statistics.mean([1, 2, 3]), statistics.median([1, 2, 3]))
print(datetime.date(2024, 2, 29).isoformat())
print(re.findall(r'\d+', 'a1b22'))
print(json.loads('{"a": 1}')['a'])
```

输出：

```text
3.1416 6
2 2
2024-02-29
['1', '22']
1
```

## 12.4 输入输出

| 能力 | 等级 | 说明 |
|---|---|---|
| `print` | ✅ | 多参数、`sep=`、`end=`、`*` 展开 |
| `input` | ✅ | Scratch 提问气泡；等待时状态 `Waiting for input` |
| 控制台 | ✅ | 26 列 × 9 行一页，自动折行，保留 2000 行 |
| 变量面板 | ✅ | `name = value`，4 行一页，超长截断 |
| 导出/导入 | ✅ | EXPORT 一行式，`\n` 表示换行；IMPORT 粘回 |
| DEMO / HELP | ✅ | 30 个 DEMO + 新版 HELP |
| RUN / STEP / STOP | ✅ | 整跑 / 单步 / 中断 |
| SPEED | ✅ | 快/慢；慢速约 1 行/帧 |

## 对应 DEMO

- DEMO 23：Numeric modules
- DEMO 24：Text, data, input

---

# 第 13 章 运行限制与兼容性

## 13.1 上限

| 项目 | 限制 |
|---|---|
| 源码行数 | 1000 |
| 单行字符 | 2000 |
| 单个值 | 16384 字符 |
| 控制台保留 | 2000 行 |
| 步数 | 慢速 50,000 / 快速 500,000 |
| 递归深度 | 512 |
| 表达式深度 | 768 |
| 代码区 | 约 44 列 × 16 行一页 |
| 控制台 | 26 列 × 9 行一页 |
| 变量面板 | 4 行一页 |

超过限制通常报 `LimitError`、`RecursionError` 或对应的 `ValueError`；用 `STOP` 或 `SPEED` 止损。

## 13.2 与 CPython 的典型差异

| 写法 | MiniPy | CPython |
|---|---|---|
| `print(range(3))` | `[0, 1, 2]` | `range(0, 3)` |
| `type(range(3))` | 列表类型 | `range` |
| `repr(d.keys())` | `['a']` 这类列表样式 | `dict_keys(['a'])` |
| `print(Counter('aab'))` | 对象形式 | `Counter({'a': 2, 'b': 1})` |
| `chr(20013)` | `ValueError` | `中` |
| `'\u4e2d'` | 字面反斜杠 + `u` | `中` |
| `format(1.5, '.2f')` | `SyntaxError` | `1.50` |
| `[*a, *b]` | 不支持 | 支持 |
| `a[0][0:1] = ...` | 不支持 | 支持 |
| `namedtuple` / `dict.fromkeys` | 不支持 | 支持 |
| `math.comb/perm/lcm/prod/dist` | 不支持 | 支持 |
| `json.dumps(..., separators=...)` | 不支持 | 支持 |
| `os` / 文件 / 网络 | 不支持 | 支持 |
| `async/await`、`match`、`:=`、类型注解 | 不支持 | 支持 |

## 13.3 已知未闭合边界

- 嵌套切片赋值；
- 列表字面量星号展开（调用点星号可用）；
- 字典视图的显式 `repr`/`str` 和部分迭代器生命周期；
- 嵌套删除共享子对象、共享子对象直接传参等深层别名边界；
- `Counter` 的 `repr`/`most_common`；
- `@staticmethod`、带参数装饰器工厂。

## 13.4 验收状态

v5.3 的语言核心沿用 v5.2：1,667 次历史回放中 **1,624 次严格通过**；剩余差异主要是异常文案、时钟/地址相关输出和少量嵌套别名/视图边界。v5.3 演示层完成了 30/30 加载核对、DEMO 25/30 实际 RUN、40/40 回归子集。

---

# 第 14 章 30 个 DEMO 索引

| # | 标题 | 类别 | 行数 |
|---:|---|---|---:|
| 1 | Flow and decisions | 基础语法与运算 | 23 |
| 2 | Operators and bits | 基础语法与运算 | 20 |
| 3 | Big integers and floats | 数字与类型 | 12 |
| 4 | Types and conversions | 数字与类型 | 15 |
| 5 | Text methods | 字符串与格式化 | 14 |
| 6 | Three format styles | 字符串与格式化 | 14 |
| 7 | List methods and slices | 列表与元组 | 18 |
| 8 | Tuples and unpacking | 列表与元组 | 18 |
| 9 | Dictionary methods | 字典与集合 | 16 |
| 10 | Sets and frozensets | 字典与集合 | 15 |
| 11 | Loop control | 控制流与推导式 | 27 |
| 12 | Comprehensions | 控制流与推导式 | 13 |
| 13 | Arguments and recursion | 函数与闭包 | 27 |
| 14 | Closures and decorators | 函数与闭包 | 36 |
| 15 | Class basics | 类与继承 | 23 |
| 16 | Inheritance and MRO | 类与继承 | 34 |
| 17 | Try and custom errors | 异常处理 | 33 |
| 18 | Groups and context | 异常处理 | 31 |
| 19 | Yield and send | 生成器与迭代器 | 30 |
| 20 | Iterator tools | 生成器与迭代器 | 25 |
| 21 | Builtins in action | 内建函数与算法 | 19 |
| 22 | Classic algorithms | 内建函数与算法 | 43 |
| 23 | Numeric modules | 模块与输入输出 | 22 |
| 24 | Text, data, input | 模块与输入输出 | 29 |
| 25 | Student grade report | 混合大程序 | 113 |
| 26 | Text analysis report | 混合大程序 | 120 |
| 27 | Bank account system | 混合大程序 | 145 |
| 28 | Matrix laboratory | 混合大程序 | 157 |
| 29 | Checkout simulation | 混合大程序 | 175 |
| 30 | Expression evaluator | 混合大程序 | 167 |

**建议路线**：

1. 先读第 1–3 章，配合 DEMO 1–6；
2. 再读第 4–6 章，配合 DEMO 7–12；
3. 然后第 7–10 章，配合 DEMO 13–20；
4. 最后第 11–12 章，配合 DEMO 21–24；
5. 用 DEMO 25–30 做综合练习，遇到问题回查对应章节。

---

# 附录 A：一页速查

| 想写 | MiniPy |
|---|---|
| 条件/循环 | `if/elif/else`、`while`、`for`、`break/continue` |
| 函数 | `def`、`lambda`、`*args/**kwargs`、`nonlocal` |
| 类 | `class`、`super()`、`@property`、C3 多继承 |
| 异常 | `try/except/else/finally`、`raise from`、`except*` |
| 生成器 | `yield`、`yield from`、`send/close` |
| 容器 | list/tuple/dict/set/frozenset |
| 推导式 | 列表/字典/集合 + 多 `for/if` |
| 格式化 | `%`、`.format`、f-string |
| 大整数/复数 | `2**1000`、`1+2j`、`cmath` |
| 模块 | math/cmath/time/datetime/random/statistics/re/collections/functools/itertools/heapq/json |
| 输入输出 | `print`、`input`、控制台/变量面板 |
| 调试 | `RUN/STEP/STOP/SPEED`、`Line N`、`SrcMap267` |

# 附录 B：不支持速查

- 语法：`:=`、`match`、`async/await`、类型注解；
- 内建：`format`、`bytes`、`object`、`id`、`exec`、`eval`；
- 容器：`dict.fromkeys`、`namedtuple`、`Counter.most_common`；
- 数学：`math.comb/perm/lcm/prod/dist`；
- 文件/网络/第三方库：`os`、`open`、`requests` 等；
- 装饰器：`@staticmethod`、带参数装饰器工厂；
- 赋值：嵌套切片赋值、列表字面量 `[*a, *b]`；
- 字符：`chr` 非 ASCII、`\uNNNN` 转义。

---

*本专辑以 v5.3 的 30 个 DEMO、`v5/FEATURES.md`、阶段 01/02 报告和实测探针为依据；示例与主要功能条目已用 stock scratch-vm 5.0.300 + CPython 3.14.10 抽样核对。*
