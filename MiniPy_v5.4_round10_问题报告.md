# MiniPy v5.4 round10 问题报告（仅失败程序）

日期：2026-12-05

- 被测作品：`MiniPy_v5.4_round10.sb3`，SHA-256 `bd6d4a76a719cb479d7423b96dce928a0b09bcba15abd096c7f4956253d74b1e`
- 运行环境：Node 22.19.0，仓库 `_work/vm5300` 的 scratch-vm；参考实现 CPython 3.14.10
- 测试口径：与仓库 `v5/tests/run.cjs` 相同，使用 RUN 广播；逐行比较输出（26 字符分块）、异常文本，要求源码不变、VSave/LSave/FnStack 归零
- 时限：首轮 20s；首轮未完成的 20 个用例按 120s / 100000 VM step 重跑，结果取重跑值
- 总数：89 个程序中 46 个严格通过、1 个随机交互示例（009 猜数字）单独运行正常、**42 个失败**；本报告只列这 42 个。

## 失败分类汇总

| 原因 | 数量 | 编号 |
|---|---:|---|
| 多重赋值别名 bug | 11 | 015, 023, 025, 029, 032, 043, 046, 052, 057, 060, 079 |
| 生成器/join | 7 | 013, 021, 065, 071, 072, 073, 085 |
| 语法/解析限制 | 5 | 007, 034, 064, 080, 087 |
| 模块/内置能力 | 5 | 006, 008, 010, 011, 045 |
| 嵌套类不支持 | 4 | 031, 038, 040, 041 |
| 类/闭包/元类 | 3 | 012, 024, 037 |
| 其他语义差异 | 4 | 039, 042, 056, 070 |
| 示例自身错误 | 2 | 020, 058 |
| 未完成（限额） | 1 | 086 |

## 关键复现（用于定位，均已在本作品上实测）

```text
a, b = [], 0
a.append(1)
print(a, b)                      # MiniPy: [1] [1]        CPython: [1] 0
a, b, c = [], 0, 0
a.append(9)
print(a, b, c)                 # MiniPy: [9] [9] [9]    CPython: [9] 0 0
print(' '.join(str(v).rjust(2) for v in [6, 8]))  # MiniPy: 8             CPython:  6  8
print(chr(10).join(''.join(c for c in r) for r in ['ab','cd']))  # MiniPy: abcd  CPython: ab / cd
if '=' in line: ...              # MiniPy: SyntaxError: missing expression
print(1_000_000)                 # MiniPy: SyntaxError: expression
print(y := 1)                    # MiniPy: SyntaxError: expression
print(to(*d2))                   # MiniPy: SyntaxError: parentheses
print(f(['.'] * 9, 1))           # MiniPy: SyntaxError: parentheses
class P: ...; (P(len) | (lambda n: n + 1))(3)   # MiniPy: 'P' object has no attribute f
class M: @classmethod ... M.ident(2) == M(...)  # MiniPy: 'object' object is not callable
```

---

## 006 异常处理与文件读写

- 分类：**模块/内置能力**
- MiniPy 异常：`NotImplementedError: virtual files are read-only text files`
- 耗时：1911.5 ms

### 程序源码

```python
# demo_file.py
import os

# 写文件
with open("demo.txt", "w", encoding="utf-8") as f:
    f.write("第一行\n第二行\n第三行\n")

# 读文件
with open("demo.txt", "r", encoding="utf-8") as f:
    for line_no, line in enumerate(f, 1):
        print(line_no, line.rstrip())

# 异常处理
def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        print("错误：除数不能为 0")
        return None
    finally:
        print("safe_divide 执行结束")

print(safe_divide(10, 2))
print(safe_divide(10, 0))

os.remove("demo.txt")  # 清理
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
1 第一行
2 第二行
3 第三行
safe_divide 执行结束
5.0
错误：除数不能为 0
safe_divide 执行结束
None
```

### 修复方向

MiniPy 的虚拟文件系统为只读文本，`f.write` 抛 `NotImplementedError: virtual files are read-only text files`。需实现可写虚拟文件，或将该示例标注为不支持。

---

## 007 生成器与装饰器

- 分类：**语法/解析限制**
- MiniPy 异常：`SyntaxError: expression`
- 耗时：5454.56 ms

### 程序源码

```python
# demo_advanced.py
import time

# 生成器：惰性产出，节省内存
def fibonacci(limit):
    a, b = 0, 1
    while a < limit:
        yield a
        a, b = b, a + b

print(list(fibonacci(50)))

# 装饰器：统计函数执行时间
def timer(func):
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        cost = time.perf_counter() - start
        print(f"{func.__name__} 耗时 {cost:.6f} 秒")
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(range(n))

print(slow_sum(1_000_000))
```

### 当前输出（MiniPy）

```text
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
```

### 预期输出（CPython 3.14.10）

```text
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
slow_sum 耗时 0.015369 秒
499999500000
```

### 修复方向

第 27 行 `1_000_000` 的数字下划线不支持，词法分析报 `SyntaxError: expression`。在数字字面量扫描中允许并忽略单个下划线分隔符。

---

## 008 常用标准库

- 分类：**模块/内置能力**
- MiniPy 异常：`SyntaxError: expression`
- 耗时：1755.89 ms

### 程序源码

```python
# demo_stdlib.py
import json
import re
from datetime import datetime, timedelta
from collections import Counter

# JSON 序列化 / 反序列化
data = {"name": "Alice", "tags": ["a", "b"]}
text = json.dumps(data, ensure_ascii=False, indent=2)
print(text)
print(json.loads(text)["tags"])

# 正则：提取所有邮箱
s = "联系 a@test.com 或 b@demo.org"
emails = re.findall(r"[\w.+-]+@[\w-]+\.[\w.]+", s)
print("邮箱:", emails)

# 日期
now = datetime.now()
print("现在:", now.strftime("%Y-%m-%d %H:%M:%S"))
print("一周后:", (now + timedelta(days=7)).date())

# 计数
words = "apple banana apple cherry banana apple".split()
print(Counter(words).most_common())
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
{
  "name": "Alice",
  "tags": [
    "a",
    "b"
  ]
}
['a', 'b']
邮箱: ['a@test.com', 'b@demo.org']
现在: 2026-12-05 13:31:58
一周后: 2026-12-12
[('apple', 3), ('banana', 2), ('cherry', 1)]
```

### 修复方向

`json.dumps(d, ensure_ascii=False, indent=2)` 的关键字参数报 `SyntaxError: expression`（探针 J1/C5/C6）；此外探针确认 `import datetime` 报 NameError、`from collections import Counter` 未绑定、`collections.deque` 缺失。需修调用关键字参数解析与这些模块的注册/from-import。

---

## 010 2 统计文本词频

- 分类：**模块/内置能力**
- MiniPy 异常：`AttributeError: Counter has no attribute 'most_common'`
- 耗时：8846.62 ms

### 程序源码

```python
# word_count.py
import re
from collections import Counter

def word_count(text):
    words = re.findall(r"[a-zA-Z']+", text.lower())
    return Counter(words)

sample = """
Python is great. Python is easy to learn.
Learning Python makes programming fun.
"""
for word, count in word_count(sample).most_common(5):
    print(f"{word:10} {count}")
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
python     3
is         2
great      1
easy       1
to         1
```

### 修复方向

`Counter` 未实现 `most_common()`（探针与文档均确认），需补充该方法。

---

## 011 3 批量重命名文件（先演练，不实际改名）

- 分类：**模块/内置能力**
- MiniPy 异常：`ImportError: no module named pathlib`
- 耗时：95.1 ms

### 程序源码

```python
# batch_rename.py
from pathlib import Path

folder = Path(".")          # 目标目录
prefix = "img_"             # 新文件名前缀
DRY_RUN = True              # True 只打印，False 才真正改

for i, path in enumerate(sorted(folder.glob("*.jpg")), start=1):
    new_name = f"{prefix}{i:03d}{path.suffix}"
    print(f"{path.name} -> {new_name}")
    if not DRY_RUN:
        path.rename(path.with_name(new_name))



### 学习建议
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
photo1.jpg -> img_001.jpg
photo2.jpg -> img_002.jpg
```

### 修复方向

`pathlib` 模块缺失（`ImportError: no module named pathlib`）。实现 Path 的最小子集（glob/name/suffix/with_name/rename）或标注不支持。

---

## 012 手写工具集：memoize + 生成器窗口 + 管道组合

- 分类：**类/闭包/元类**
- MiniPy 异常：`AttributeError: 'bool' object has no attribute 'split'`
- 耗时：23510.46 ms

### 程序源码

```python
# Pure ASCII, zero imports, no input().
# Features: memoization, generators, sliding windows, pipe-style __or__.

def memoize(func):
    cache = {}
    def wrapper(*args):
        if args not in cache:
            cache[args] = func(*args)
        return cache[args]
    wrapper.cache = cache
    return wrapper


@memoize
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)


def fib_seq(limit):
    a, b = 0, 1
    while a < limit:
        yield a
        a, b = b, a + b


def take(n, iterable):
    it = iter(iterable)
    for _ in range(n):
        try:
            yield next(it)
        except StopIteration:
            return


def window(size, iterable):
    buf = []
    for item in iterable:
        buf.append(item)
        if len(buf) == size:
            yield tuple(buf)
            buf.pop(0)


class Pipeline:
    def __init__(self, func=None):
        self.func = func

    def __or__(self, nxt):
        if self.func is None:
            return Pipeline(nxt)
        first = self.func
        return Pipeline(lambda x: nxt(first(x)))

    def __call__(self, value):
        return value if self.func is None else self.func(value)

    def __repr__(self):
        return "Pipeline(<empty>)" if self.func is None else "Pipeline(<composed>)"


def words(text):
    cleaned = "".join(ch.lower() if ch.isalnum() else " " for ch in text)
    return cleaned.split()


def top_words(text, k):
    counts = {}
    for w in words(text):
        counts[w] = counts.get(w, 0) + 1
    ranked = sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))
    return ranked[:k]


def main():
    print("== Fibonacci with memoization ==")
    print([fib(n) for n in range(10)])
    print("cache entries:", len(fib.cache))

    print()
    print("== Generator + sliding window ==")
    nums = list(take(12, fib_seq(100)))
    print("first 12 fibs:", nums)
    for w in take(3, window(3, nums)):
        print("window", w, "avg {:.2f}".format(sum(w) / len(w)))

    print()
    print("== Pipe-style composition ==")
    text = "The quick brown fox jumps over the lazy dog. The dog sleeps."
    p = Pipeline(words) | (lambda ws: [w for w in ws if len(w) > 3])
    print(p)
    print("kept words:", p(text))

    print()
    print("== Manual word counting ==")
    for w, c in top_words(text, 5):
        print("{:8} {}".format(w, c))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
== Fibonacci with memoization ==
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
cache entries: 10

== Generator + sliding window ==
first 12 fibs: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]
window (0, 1, 1) avg 0.67
window (1, 1, 2) avg 1.33
window (1, 2, 3) avg 2.00

== Pipe-style composition ==
Pipeline(<composed>)
```

### 预期输出（CPython 3.14.10）

```text
== Fibonacci with memoization ==
[0, 1, 1, 2, 3, 5, 8, 13, 21, 34]
cache entries: 10

== Generator + sliding window ==
first 12 fibs: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89]
window (0, 1, 1) avg 0.67
window (1, 1, 2) avg 1.33
window (1, 2, 3) avg 2.00

== Pipe-style composition ==
Pipeline(<composed>)
kept words: ['quick', 'brown', 'jumps', 'over', 'lazy', 'sleeps']

== Manual word counting ==
the      3
dog      2
brown    1
fox      1
jumps    1
```

### 修复方向

`Pipeline.__or__` 中 `lambda x: nxt(first(x))` 的闭包/实例属性绑定错误（探针 S9 复现 `'P' object has no attribute f`），`words()` 收到 bool 后报 `bool.split`。修复类实例属性与闭包变量捕获；并回归 `join`+生成器表达式。

---

## 013 游程编码（RLE）：生成器分组

- 分类：**生成器/join**
- MiniPy 异常：`SyntaxError: for <name> in ...`
- 耗时：2759.86 ms

### 程序源码

```python
# Pure ASCII, zero imports, no input().
# Features: generator-based grouping, round-trip encode/decode.

def runs(data):
    it = iter(data)
    try:
        prev = next(it)
    except StopIteration:
        return
    count = 1
    for ch in it:
        if ch == prev:
            count += 1
        else:
            yield prev, count
            prev, count = ch, 1
    yield prev, count


def encode(data):
    return [(ch, n) for ch, n in runs(data)]


def decode(pairs):
    return "".join(ch * n for ch, n in pairs)


def main():
    data = "aaabbbccccd"
    enc = encode(data)
    print("encoded:", enc)
    print("decoded:", decode(enc))
    print("round trip ok:", decode(enc) == data)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
encoded: [('a', 3), ('b', 3), ('c', 4), ('d', 1)]
```

### 预期输出（CPython 3.14.10）

```text
encoded: [('a', 3), ('b', 3), ('c', 4), ('d', 1)]
decoded: aaabbbccccd
round trip ok: True
```

### 修复方向

`"".join(ch * n for ch, n in pairs)`：生成器表达式使用元组目标并作为 `join` 实参时解析失败（`SyntaxError: for <name> in ...`）。扩展 genexpr 解析以支持 `for a, b in ...`。

---

## 015 状态机：解析简单数学表达式

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`AttributeError: 'str' object has no attribute 'append'`
- 耗时：843.37 ms

### 程序源码

```python
def tokenize(s):
    tokens, buf = [], ""
    for ch in s:
        if ch.isdigit():
            buf += ch
        else:
            if buf:
                tokens.append(("num", int(buf)))
                buf = ""
            if ch.strip():
                tokens.append(("op", ch))
    if buf:
        tokens.append(("num", int(buf)))
    return tokens


def evaluate(tokens):
    # state machine over ops with left-to-right for same precedence
    def apply(stack, op):
        b, a = stack.pop(), stack.pop()
        stack.append({"+": a + b, "-": a - b, "*": a * b, "/": a // b}[op])

    out, ops = [], []
    prec = {"+": 1, "-": 1, "*": 2, "/": 2}
    for kind, val in tokens:
        if kind == "num":
            out.append(val)
        else:
            while ops and prec[ops[-1]] >= prec[val]:
                apply(out, ops.pop())
            ops.append(val)
    while ops:
        apply(out, ops.pop())
    return out[0]


def main():
    expr = "3 + 5 * 2 - 8 / 4"
    print(tokenize(expr))
    print(evaluate(tokenize(expr)))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
[('num', 3), ('op', '+'), ('num', 5), ('op', '*'), ('num', 2), ('op', '-'), ('num', 8), ('op', '/'), ('num', 4)]
11
```

### 修复方向

第 2 行 `tokens, buf = [], ""` 使 `tokens` 与 `buf` 被错误绑定成同一个对象（`tokens` 变成字符串），随后 `tokens.append` 抛错。修复多重赋值的求值/绑定：每个目标必须获得各自独立的右值，列表字面量不能被所有目标共享。

---

## 020 自定义上下文管理器（类 + 生成器两种写法）

- 分类：**示例自身错误**
- MiniPy 异常：`TypeError: object does not support the context manager protocol`
- 耗时：2038.69 ms

### 程序源码

```python
class Timer:
    def __init__(self, label):
        self.label = label
        self.ticks = 0

    def __enter__(self):
        self.ticks += 1
        print("[enter]", self.label, "round", self.ticks)
        return self

    def __exit__(self, exc_type, exc, tb):
        print("[exit]", self.label, "exc:", exc_type.__name__ if exc_type else None)
        return exc_type is ValueError


def managed(log):
    log.append("open")
    try:
        yield log
    finally:
        log.append("close")


def main():
    with Timer("stage") as t:
        print("working", t.label)

    with Timer("guard"):
        raise ValueError("swallowed")

    log = []
    with managed(log) as l:
        l.append("body")
    print(log)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
[enter] stage round 1
working stage
[exit] stage exc: None
[enter] guard round 1
[exit] guard exc: ValueError
```

### 预期输出（CPython 3.14.10）

```text
[enter] stage round 1
working stage
[exit] stage exc: None
[enter] guard round 1
[exit] guard exc: ValueError
```

CPython 异常：`TypeError: 'generator' object does not support the context manager protocol (missed __exit__ method)`

### 修复方向

该示例本身缺少 `@contextlib.contextmanager`，CPython 3.14 同样抛 TypeError；MiniPy 输出与 CPython 完全一致，仅异常措辞不同。建议修文档示例（加装饰器），MiniPy 无需修改。

---

## 021 链表实现（节点、迭代、反转）

- 分类：**生成器/join**
- MiniPy 异常：`TypeError: comprehension needs an iterable`
- 耗时：1332.18 ms

### 程序源码

```python
class Node:
    def __init__(self, value, nxt=None):
        self.value = value
        self.nxt = nxt


class LinkedList:
    def __init__(self, values=()):
        self.head = None
        for v in reversed(list(values)):
            self.head = Node(v, self.head)

    def __iter__(self):
        cur = self.head
        while cur:
            yield cur.value
            cur = cur.nxt

    def push(self, value):
        self.head = Node(value, self.head)

    def reverse(self):
        prev, cur = None, self.head
        while cur:
            nxt = cur.nxt
            cur.nxt = prev
            prev, cur = cur, nxt
        self.head = prev

    def __repr__(self):
        return " -> ".join(str(v) for v in self)


def main():
    ll = LinkedList([1, 2, 3, 4])
    ll.push(0)
    print(ll)
    ll.reverse()
    print(ll)
    print(list(ll))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
0 -> 1 -> 2 -> 3 -> 4
4 -> 3 -> 2 -> 1 -> 0
[4, 3, 2, 1, 0]
```

### 修复方向

`" -> ".join(str(v) for v in self)`：`self` 是自定义可迭代对象，生成器表达式报 `comprehension needs an iterable`。修复 genexpr/join 对自定义迭代器协议的处理。

---

## 023 归并与快排（递归 + 原地分区）

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`TypeError: can only concatenate list (not "int") to list`
- 耗时：5167.58 ms

### 程序源码

```python
def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left = merge_sort(arr[:mid])
    right = merge_sort(arr[mid:])
    merged, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            merged.append(left[i])
            i += 1
        else:
            merged.append(right[j])
            j += 1
    merged.extend(left[i:])
    merged.extend(right[j:])
    return merged


def quick_sort(arr, lo=0, hi=None):
    if hi is None:
        hi = len(arr) - 1
    if lo >= hi:
        return arr
    pivot = arr[(lo + hi) // 2]
    i, j = lo, hi
    while i <= j:
        while arr[i] < pivot:
            i += 1
        while arr[j] > pivot:
            j -= 1
        if i <= j:
            arr[i], arr[j] = arr[j], arr[i]
            i += 1
            j -= 1
    quick_sort(arr, lo, j)
    quick_sort(arr, i, hi)
    return arr


def main():
    data = [5, 2, 9, 1, 5, 6, 3, 8]
    print(merge_sort(data))
    print(quick_sort(data[:]))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
[1, 2, 3, 5, 5, 6, 8, 9]
[1, 2, 3, 5, 5, 6, 8, 9]
```

### 修复方向

第 7 行 `merged, i, j = [], 0, 0` 触发同一别名缺陷，`i`/`j` 变成列表，执行 `i += 1` 时报“list + int”。修复 `a, b = [], 0` 类多重赋值。另注意第 15-16 行 `extend(切片)`。

---

## 024 矩阵类（加、乘、转置、单位阵）

- 分类：**类/闭包/元类**
- MiniPy 异常：`TypeError: 'object' object is not callable`
- 耗时：17001.85 ms

### 程序源码

```python
class Matrix:
    def __init__(self, rows):
        self.rows = [list(r) for r in rows]
        self.n = len(self.rows)
        self.m = len(self.rows[0]) if self.rows else 0

    def __add__(self, other):
        return Matrix([[a + b for a, b in zip(ra, rb)]
                       for ra, rb in zip(self.rows, other.rows)])

    def __mul__(self, other):
        bt = other.transpose().rows
        return Matrix([[sum(a * b for a, b in zip(row, col)) for col in bt]
                       for row in self.rows])

    def __eq__(self, other):
        return isinstance(other, Matrix) and self.rows == other.rows

    def transpose(self):
        return Matrix([list(c) for c in zip(*self.rows)])

    @classmethod
    def identity(cls, size):
        return cls([[1 if i == j else 0 for j in range(size)] for i in range(size)])

    def __repr__(self):
        return "\n".join(" ".join("{:3}".format(v) for v in r) for r in self.rows)


def main():
    a = Matrix([[1, 2], [3, 4]])
    b = Matrix([[5, 6], [7, 8]])
    print(a + b)
    print(a * b)
    print(a.transpose())
    print(Matrix.identity(3))
    print(a * Matrix.identity(2) == a)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
  6   8  10  12
 19  22  43  50
  1   3   2   4
```

### 预期输出（CPython 3.14.10）

```text
  6   8
 10  12
 19  22
 43  50
  1   3
  2   4
  1   0   0
  0   1   0
  0   0   1
True
```

### 修复方向

探针 S20 复现：`@classmethod` 中 `cls(...)` 与 `isinstance` 组合报 `'object' object is not callable`。修复 classmethod 的 cls 绑定、类对象调用及 isinstance。

---

## 025 简单词法分析器 + 计算器（递归下降）

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`TypeError: can only concatenate list (not "int") to list`
- 耗时：10814.34 ms

### 程序源码

```python
def lex(s):
    out, i = [], 0
    while i < len(s):
        c = s[i]
        if c.isspace():
            i += 1
        elif c.isdigit():
            j = i
            while j < len(s) and s[j].isdigit():
                j += 1
            out.append(("num", int(s[i:j])))
            i = j
        else:
            out.append(("op", c))
            i += 1
    return out


class Parser:
    def __init__(self, tokens):
        self.toks = tokens
        self.pos = 0

    def peek(self):
        return self.toks[self.pos] if self.pos < len(self.toks) else (None, None)

    def eat(self, kind=None, val=None):
        t = self.peek()
        if kind and t[0] != kind:
            raise SyntaxError("expected " + kind)
        if val and t[1] != val:
            raise SyntaxError("expected " + str(val))
        self.pos += 1
        return t

    def expr(self):
        node = self.term()
        while self.peek() == ("op", "+") or self.peek() == ("op", "-"):
            op = self.eat()[1]
            rhs = self.term()
            node = (op, node, rhs)
        return node

    def term(self):
        node = self.factor()
        while self.peek() == ("op", "*") or self.peek() == ("op", "/"):
            op = self.eat()[1]
            rhs = self.factor()
            node = (op, node, rhs)
        return node

    def factor(self):
        t = self.peek()
        if t[0] == "num":
            self.eat()
            return t[1]
        if t == ("op", "("):
            self.eat()
            node = self.expr()
            self.eat("op", ")")
            return node
        if t == ("op", "-"):
            self.eat()
            return ("neg", self.factor())
        raise SyntaxError("unexpected token " + str(t))


def eval_ast(node):
    if isinstance(node, int):
        return node
    op = node[0]
    if op == "neg":
        return -eval_ast(node[1])
    a, b = eval_ast(node[1]), eval_ast(node[2])
    return {"+": a + b, "-": a - b, "*": a * b, "/": a // b}[op]


def main():
    for s in ["1 + 2 * 3", "(1 + 2) * 3", "-4 + 10 / 2", "2 * (3 + 4) - 5"]:
        print(s, "=", eval_ast(Parser(lex(s)).expr()))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
1 + 2 * 3 = 7
```

### 预期输出（CPython 3.14.10）

```text
1 + 2 * 3 = 7
(1 + 2) * 3 = 9
-4 + 10 / 2 = 1
2 * (3 + 4) - 5 = 9
```

### 修复方向

`out, i = [], 0` 使 `out` 与 `i` 指向同一列表，后续 `i += 1` 报“list + int”。修复多重赋值后应可恢复。

---

## 029 字符串算法：KMP / Rabin-Karp / Manacher

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`AttributeError: 'int' object has no attribute 'append'`
- 耗时：2360.99 ms

### 程序源码

```python
def build_lps(p):
    lps = [0] * len(p)
    k = 0
    for i in range(1, len(p)):
        while k > 0 and p[i] != p[k]:
            k = lps[k - 1]
        if p[i] == p[k]:
            k += 1
        lps[i] = k
    return lps


def kmp_search(text, pat):
    if not pat:
        return []
    lps = build_lps(pat)
    res, k = [], 0
    for i, ch in enumerate(text):
        while k > 0 and ch != pat[k]:
            k = lps[k - 1]
        if ch == pat[k]:
            k += 1
        if k == len(pat):
            res.append(i - len(pat) + 1)
            k = lps[k - 1]
    return res


def rabin_karp(text, pat, base=31, mod=10 ** 9 + 7):
    n, m = len(text), len(pat)
    if m == 0 or m > n:
        return []
    ph = 0
    for ch in pat:
        ph = (ph * base + ord(ch)) % mod
    power = pow(base, m - 1, mod)
    h, res = 0, []
    for i in range(n):
        h = (h * base + ord(text[i])) % mod
        if i >= m:
            h = (h - ord(text[i - m]) * power) % mod
        if i >= m - 1 and h == ph and text[i - m + 1:i + 1] == pat:
            res.append(i - m + 1)
    return res


def longest_palindrome(s):
    t = "^#" + "#".join(s) + "#$"
    p = [0] * len(t)
    c = r = 0
    for i in range(1, len(t) - 1):
        mirror = 2 * c - i
        if i < r:
            p[i] = min(r - i, p[mirror])
        while t[i + p[i] + 1] == t[i - p[i] - 1]:
            p[i] += 1
        if i + p[i] > r:
            c, r = i, i + p[i]
    length, center = max((v, i) for i, v in enumerate(p))
    start = (center - length) // 2
    return s[start:start + length]


def main():
    print(kmp_search("ababcababcabc", "abc"))
    print(rabin_karp("ababcababcabc", "abc"))
    print(longest_palindrome("forgeeksskeegfor"))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
[2, 7, 10]
[]
geeksskeeg
```

### 修复方向

`res, k = [], 0` 使目标共享列表，`res.append`/`k` 中至少一个拿到错误类型（int 上调用 append）。修复多重赋值。

---

## 031 二叉搜索树

- 分类：**嵌套类不支持**
- MiniPy 异常：`AttributeError: 'BST' object has no attribute Node`
- 耗时：2397.89 ms

### 程序源码

```python
class BST:
    class Node:
        __slots__ = ("value", "left", "right")

        def __init__(self, value):
            self.value = value
            self.left = None
            self.right = None

    def __init__(self):
        self.root = None
        self.size = 0

    def insert(self, value):
        if self.root is None:
            self.root = self.Node(value)
            self.size += 1
            return True
        cur = self.root
        while True:
            if value < cur.value:
                if cur.left is None:
                    cur.left = self.Node(value)
                    self.size += 1
                    return True
                cur = cur.left
            elif value > cur.value:
                if cur.right is None:
                    cur.right = self.Node(value)
                    self.size += 1
                    return True
                cur = cur.right
            else:
                return False

    def contains(self, value):
        cur = self.root
        while cur:
            if value == cur.value:
                return True
            cur = cur.left if value < cur.value else cur.right
        return False

    def inorder(self):
        stack, cur = [], self.root
        while stack or cur:
            while cur:
                stack.append(cur)
                cur = cur.left
            cur = stack.pop()
            yield cur.value
            cur = cur.right

    def level_order(self):
        if self.root is None:
            return []
        out, level = [], [self.root]
        while level:
            out.append([n.value for n in level])
            nxt = []
            for n in level:
                if n.left:
                    nxt.append(n.left)
                if n.right:
                    nxt.append(n.right)
            level = nxt
        return out

    def height(self):
        def go(node):
            if node is None:
                return 0
            return 1 + max(go(node.left), go(node.right))
        return go(self.root)

    def __iter__(self):
        return self.inorder()


def main():
    bst = BST()
    for v in [8, 3, 10, 1, 6, 14, 4, 7, 13]:
        bst.insert(v)
    print(list(bst))
    print("size:", bst.size, "height:", bst.height())
    print(bst.level_order())
    print(bst.contains(7), bst.contains(9))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
[1, 3, 4, 6, 7, 8, 10, 13, 14]
size: 9 height: 4
[[8], [3, 10], [1, 6, 14], [4, 7, 13]]
True False
```

### 修复方向

`self.Node(...)` 取不到类体内的嵌套类，报 `'BST' object has no attribute Node`（探针 nested_class 复现）。类创建时应把嵌套类绑定为类属性。

---

## 032 回溯：全排列 / 子集 / N 皇后

- 分类：**多重赋值别名 bug**
- MiniPy 状态：执行完成，但输出与 CPython 不一致
- 耗时：17209.01 ms

### 程序源码

```python
def permutations_backtrack(items):
    items = list(items)
    out, used = [], [False] * len(items)

    def go(path):
        if len(path) == len(items):
            out.append(path[:])
            return
        for i in range(len(items)):
            if used[i]:
                continue
            used[i] = True
            path.append(items[i])
            go(path)
            path.pop()
            used[i] = False

    go([])
    return out


def subsets_backtrack(items):
    out = []

    def go(start, path):
        out.append(path[:])
        for i in range(start, len(items)):
            path.append(items[i])
            go(i + 1, path)
            path.pop()

    go(0, [])
    return out


def n_queens(n):
    solutions = []
    cols, diag1, diag2 = set(), set(), set()
    board = []

    def go(row):
        if row == n:
            solutions.append(board[:])
            return
        for c in range(n):
            if c in cols or (row - c) in diag1 or (row + c) in diag2:
                continue
            cols.add(c)
            diag1.add(row - c)
            diag2.add(row + c)
            board.append("." * c + "Q" + "." * (n - c - 1))
            go(row + 1)
            board.pop()
            cols.discard(c)
            diag1.discard(row - c)
            diag2.discard(row + c)

    go(0)
    return solutions


def main():
    print(permutations_backtrack([1, 2, 3]))
    print(subsets_backtrack([1, 2, 3]))
    sols = n_queens(4)
    print("4-queens:", len(sols))
    for row in sols[0]:
        print(row)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
[False, False, False, [1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
4-queens: 2
.Q..
...Q
Q...
..Q.
```

### 预期输出（CPython 3.14.10）

```text
[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
4-queens: 2
.Q..
...Q
Q...
..Q.
```

### 修复方向

`out, used = [], [False] * len(items)` 把两个目标绑定到同一个列表，实际输出以 `[False, False, False, [1, 2, 3], ...]` 开头。修复多重赋值；同时检查嵌套列表作为右值时的引用。

---

## 034 手写日期运算

- 分类：**语法/解析限制**
- MiniPy 异常：`SyntaxError: parentheses`
- 耗时：1229.05 ms

### 程序源码

```python
MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
WEEKDAYS = ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu", "Fri"]


def is_leap(y):
    return y % 4 == 0 and (y % 100 != 0 or y % 400 == 0)


def days_in_month(y, m):
    if m == 2 and is_leap(y):
        return 29
    return MONTH_DAYS[m - 1]


def to_ordinal(y, m, d):
    total = 0
    for yy in range(1, y):
        total += 366 if is_leap(yy) else 365
    for mm in range(1, m):
        total += days_in_month(y, mm)
    return total + d


def from_ordinal(n):
    y = 1
    while True:
        span = 366 if is_leap(y) else 365
        if n <= span:
            break
        n -= span
        y += 1
    m = 1
    while n > days_in_month(y, m):
        n -= days_in_month(y, m)
        m += 1
    return y, m, n


def day_diff(d1, d2):
    return to_ordinal(*d2) - to_ordinal(*d1)


def weekday(y, m, d):
    yy, mm = y, m
    if mm < 3:
        mm += 12
        yy -= 1
    k, j = yy % 100, yy // 100
    h = (d + 13 * (mm + 1) // 5 + k + k // 4 + j // 4 + 5 * j) % 7
    return WEEKDAYS[h]


def add_days(y, m, d, n):
    return from_ordinal(to_ordinal(y, m, d) + n)


def main():
    print(is_leap(2000), is_leap(1900), is_leap(2024))
    print(day_diff((2024, 1, 1), (2024, 3, 1)))
    print(add_days(2024, 2, 28, 2))
    print(from_ordinal(1))
    print(weekday(2026, 12, 5))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
True False True
```

### 预期输出（CPython 3.14.10）

```text
True False True
60
(2024, 3, 1)
(1, 1, 1)
Sat
```

### 修复方向

`to_ordinal(*d2) - to_ordinal(*d1)` 对元组形参做星号解包调用，报 `SyntaxError: parentheses`（探针 S3 复现）。修复调用表达式中的 `*args` 解包。

---

## 037 元类注册表

- 分类：**类/闭包/元类**
- MiniPy 异常：`KeyError: 'unknown handler: double'`
- 耗时：2226.29 ms

### 程序源码

```python
class Registry(type):
    registry = {}

    def __new__(mcs, name, bases, ns):
        cls = super().__new__(mcs, name, bases, ns)
        key = ns.get("key")
        if bases and key:
            mcs.registry[key] = cls
        return cls


class Handler(metaclass=Registry):
    key = None

    def handle(self, x):
        raise NotImplementedError


class Doubler(Handler):
    key = "double"

    def handle(self, x):
        return x * 2


class Squarer(Handler):
    key = "square"

    def handle(self, x):
        return x * x


class Negate(Handler):
    key = "neg"

    def handle(self, x):
        return -x


def dispatch(key, x):
    if key not in Registry.registry:
        raise KeyError("unknown handler: " + key)
    return Registry.registry[key]().handle(x)


def main():
    print(sorted(Registry.registry))
    for key in ["double", "square", "neg"]:
        print(key, "->", dispatch(key, 5))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
[]
```

### 预期输出（CPython 3.14.10）

```text
['double', 'neg', 'square']
double -> 10
square -> 25
neg -> -5
```

### 修复方向

元类 `Registry.__new__` 中 `super().__new__` 与注册逻辑未生效，`Registry.registry` 为空，dispatch 报 `unknown handler`。修复元类创建、`super()` 与类属性继承。

---

## 038 Trie 前缀树

- 分类：**嵌套类不支持**
- MiniPy 异常：`AttributeError: 'Trie' object has no attribute Node`
- 耗时：849.73 ms

### 程序源码

```python
class Trie:
    class Node:
        __slots__ = ("children", "is_end", "count")

        def __init__(self):
            self.children = {}
            self.is_end = False
            self.count = 0

    def __init__(self):
        self.root = self.Node()

    def insert(self, word):
        cur = self.root
        for ch in word:
            if ch not in cur.children:
                cur.children[ch] = self.Node()
            cur = cur.children[ch]
            cur.count += 1
        cur.is_end = True

    def _walk(self, s):
        cur = self.root
        for ch in s:
            if ch not in cur.children:
                return None
            cur = cur.children[ch]
        return cur

    def search(self, word):
        node = self._walk(word)
        return node is not None and node.is_end

    def starts_with(self, prefix):
        return self._walk(prefix) is not None

    def count_prefix(self, prefix):
        node = self._walk(prefix)
        return node.count if node else 0

    def words(self):
        out = []

        def go(node, path):
            if node.is_end:
                out.append("".join(path))
            for ch, child in node.children.items():
                path.append(ch)
                go(child, path)
                path.pop()

        go(self.root, [])
        return out

    def longest_common_prefix(self):
        cur, prefix = self.root, []
        while len(cur.children) == 1 and not cur.is_end:
            ch, nxt = next(iter(cur.children.items()))
            prefix.append(ch)
            cur = nxt
        return "".join(prefix)


def main():
    trie = Trie()
    for w in ["cat", "car", "card", "care", "dog"]:
        trie.insert(w)
    print(trie.words())
    print(trie.search("car"), trie.search("ca"), trie.starts_with("ca"))
    print("prefix ca count:", trie.count_prefix("ca"))
    print("lcp:", trie.longest_common_prefix())


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
['cat', 'car', 'card', 'care', 'dog']
True False True
prefix ca count: 4
lcp: 
```

### 修复方向

`self.Node` 取不到嵌套类。修类体嵌套类绑定。

---

## 039 手写 JSON 解析器 + 序列化

- 分类：**其他语义差异**
- MiniPy 异常：`JSONError: expected '"' at 60`
- 耗时：18829.33 ms

### 程序源码

```python
class JSONError(Exception):
    pass


class JSONParser:
    def __init__(self, text):
        self.text = text
        self.pos = 0

    def skip(self):
        while self.pos < len(self.text) and self.text[self.pos] in " \t\r\n":
            self.pos += 1

    def peek(self):
        self.skip()
        return self.text[self.pos] if self.pos < len(self.text) else ""

    def expect(self, ch):
        self.skip()
        if self.pos >= len(self.text) or self.text[self.pos] != ch:
            raise JSONError("expected {!r} at {}".format(ch, self.pos))
        self.pos += 1

    def parse(self):
        value = self.value()
        self.skip()
        if self.pos != len(self.text):
            raise JSONError("trailing content at {}".format(self.pos))
        return value

    def value(self):
        ch = self.peek()
        if ch == "{":
            return self.obj()
        if ch == "[":
            return self.arr()
        if ch == '"':
            return self.string()
        if ch in "-0123456789":
            return self.number()
        for lit, val in (("true", True), ("false", False), ("null", None)):
            if self.text.startswith(lit, self.pos):
                self.pos += len(lit)
                return val
        raise JSONError("unexpected token at {}".format(self.pos))

    def obj(self):
        self.expect("{")
        out = {}
        if self.peek() == "}":
            self.pos += 1
            return out
        while True:
            key = self.string()
            self.expect(":")
            out[key] = self.value()
            ch = self.peek()
            if ch == ",":
                self.pos += 1
            elif ch == "}":
                self.pos += 1
                return out
            else:
                raise JSONError("expected ',' or '}' at {}".format(self.pos))

    def arr(self):
        self.expect("[")
        out = []
        if self.peek() == "]":
            self.pos += 1
            return out
        while True:
            out.append(self.value())
            ch = self.peek()
            if ch == ",":
                self.pos += 1
            elif ch == "]":
                self.pos += 1
                return out
            else:
                raise JSONError("expected ',' or ']' at {}".format(self.pos))

    def string(self):
        self.expect('"')
        buf = []
        while self.pos < len(self.text):
            ch = self.text[self.pos]
            self.pos += 1
            if ch == '"':
                return "".join(buf)
            if ch != "\\":
                buf.append(ch)
                continue
            if self.pos >= len(self.text):
                raise JSONError("dangling escape")
            esc = self.text[self.pos]
            self.pos += 1
            table = {"n": "\n", "t": "\t", "r": "\r", "b": "\b", "f": "\f"}
            if esc in table:
                buf.append(table[esc])
            elif esc in '"\\/':
                buf.append(esc)
            elif esc == "u":
                code = int(self.text[self.pos:self.pos + 4], 16)
                self.pos += 4
                buf.append(chr(code))
            else:
                raise JSONError("bad escape \\" + esc)
        raise JSONError("unterminated string")

    def number(self):
        start = self.pos
        if self.text[self.pos] == "-":
            self.pos += 1
        while self.pos < len(self.text) and self.text[self.pos].isdigit():
            self.pos += 1
        is_float = False
        if self.pos < len(self.text) and self.text[self.pos] == ".":
            is_float = True
            self.pos += 1
            while self.pos < len(self.text) and self.text[self.pos].isdigit():
                self.pos += 1
        if self.pos < len(self.text) and self.text[self.pos] in "eE":
            is_float = True
            self.pos += 1
            if self.pos < len(self.text) and self.text[self.pos] in "+-":
                self.pos += 1
            while self.pos < len(self.text) and self.text[self.pos].isdigit():
                self.pos += 1
        raw = self.text[start:self.pos]
        return float(raw) if is_float else int(raw)


def dumps(value, indent=None, level=0):
    pad = "" if indent is None else " " * (indent * level)
    inner_pad = "" if indent is None else " " * (indent * (level + 1))
    sep = "" if indent is None else "\n"
    colon = ": " if indent is not None else ":"

    if value is None:
        return "null"
    if value is True:
        return "true"
    if value is False:
        return "false"
    if isinstance(value, (int, float)):
        return repr(value)
    if isinstance(value, str):
        out = ['"']
        for ch in value:
            if ch == '"':
                out.append('\\"')
            elif ch == "\\":
                out.append("\\\\")
            elif ch == "\n":
                out.append("\\n")
            elif ch == "\t":
                out.append("\\t")
            elif ord(ch) < 32:
                out.append("\\u{:04x}".format(ord(ch)))
            else:
                out.append(ch)
        out.append('"')
        return "".join(out)
    if isinstance(value, dict):
        if not value:
            return "{}"
        parts = [
            "{}{}{}{}".format(inner_pad, dumps(k, indent, level + 1), colon,
                              dumps(v, indent, level + 1))
            for k, v in value.items()
        ]
        return "{" + sep + ("," + sep).join(parts) + sep + pad + "}"
    if isinstance(value, list):
        if not value:
            return "[]"
        parts = [inner_pad + dumps(v, indent, level + 1) for v in value]
        return "[" + sep + ("," + sep).join(parts) + sep + pad + "]"
    raise JSONError("cannot serialize {}".format(type(value).__name__))


def main():
    text = '{"a": [1, 2, {"b": true}], "c": "x\\ny", "d": null, "e": -3.5e2}'
    data = JSONParser(text).parse()
    print(data)
    print(dumps(data))
    print(dumps(data, indent=2))
    print(JSONParser(dumps(data, indent=4)).parse() == data)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
{'a': [1, 2, {'b': True}], 'c': 'x\ny', 'd': None, 'e': -350.0}
{"a":[true,2,{true:2,{"b":true}:""}],"c":"x\ny","d":null,"e":-350.0}
{
  "a": [
    true,
    2,
    {
      true: 2,
      {
        "b": true
      }: ""
    }
  ],
  "c": "x\ny",
  "d": null,
  "e": -350.0
}
```

### 预期输出（CPython 3.14.10）

```text
{'a': [1, 2, {'b': True}], 'c': 'x\ny', 'd': None, 'e': -350.0}
{"a":[1,2,{"b":true}],"c":"x\ny","d":null,"e":-350.0}
{
  "a": [
    1,
    2,
    {
      "b": true
    }
  ],
  "c": "x\ny",
  "d": null,
  "e": -350.0
}
True
```

### 修复方向

自带 JSON 解析器在位置 60 报 `JSONError: expected '"' at 60`，解析游标与 CPython 行为不一致。逐步核对 `startswith(lit, pos)`、字符串转义/切片、数组与对象边界，定位 pos 60 对应的 `"c": "x\\ny"` 附近。

---

## 040 LRU 缓存（双向链表 + 哈希）

- 分类：**嵌套类不支持**
- MiniPy 异常：`AttributeError: 'LRUCache' object has no attribute Node`
- 耗时：1223.96 ms

### 程序源码

```python
class LRUCache:
    class Node:
        __slots__ = ("key", "value", "prev", "next")

        def __init__(self, key=None, value=None):
            self.key = key
            self.value = value
            self.prev = None
            self.next = None

    def __init__(self, capacity):
        if capacity <= 0:
            raise ValueError("capacity must be positive")
        self.capacity = capacity
        self.map = {}
        self.head = self.Node()
        self.tail = self.Node()
        self.head.next = self.tail
        self.tail.prev = self.head
        self.hits = 0
        self.misses = 0

    def _unlink(self, node):
        node.prev.next = node.next
        node.next.prev = node.prev

    def _push_front(self, node):
        node.next = self.head.next
        node.prev = self.head
        self.head.next.prev = node
        self.head.next = node

    def get(self, key):
        node = self.map.get(key)
        if node is None:
            self.misses += 1
            return -1
        self.hits += 1
        self._unlink(node)
        self._push_front(node)
        return node.value

    def put(self, key, value):
        node = self.map.get(key)
        if node is not None:
            node.value = value
            self._unlink(node)
            self._push_front(node)
            return
        if len(self.map) >= self.capacity:
            victim = self.tail.prev
            self._unlink(victim)
            del self.map[victim.key]
        node = self.Node(key, value)
        self.map[key] = node
        self._push_front(node)

    def keys(self):
        out, cur = [], self.head.next
        while cur is not self.tail:
            out.append(cur.key)
            cur = cur.next
        return out

    def __contains__(self, key):
        return key in self.map


def main():
    cache = LRUCache(3)
    for i in range(4):
        cache.put(i, i * 10)
    print(cache.keys())
    cache.get(2)
    cache.put(4, 40)
    print(cache.keys())
    print(cache.get(0), cache.get(3))
    print("hits", cache.hits, "misses", cache.misses)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
[3, 2, 1]
[4, 2, 3]
-1 30
hits 2 misses 1
```

### 修复方向

`self.Node` 取不到嵌套类。修类体嵌套类绑定。

---

## 041 跳表

- 分类：**嵌套类不支持**
- MiniPy 异常：`AttributeError: 'SkipList' object has no attribute Node`
- 耗时：1978.49 ms

### 程序源码

```python
class SkipList:
    MAX_LEVEL = 12

    class Node:
        __slots__ = ("key", "value", "forward")

        def __init__(self, key, value, level):
            self.key = key
            self.value = value
            self.forward = [None] * (level + 1)

    def __init__(self):
        self.head = self.Node(None, None, self.MAX_LEVEL)
        self.level = 0
        self.size = 0
        self.seed = 20261205

    def _rand_level(self):
        self.seed = (1103515245 * self.seed + 12345) & 0x7FFFFFFF
        rnd = self.seed
        level = 0
        while level < self.MAX_LEVEL and rnd & 1:
            level += 1
            rnd >>= 1
        return level

    def search(self, key):
        cur = self.head
        for i in range(self.level, -1, -1):
            while cur.forward[i] and cur.forward[i].key < key:
                cur = cur.forward[i]
        cur = cur.forward[0]
        return cur.value if cur and cur.key == key else None

    def insert(self, key, value):
        update = [self.head] * (self.MAX_LEVEL + 1)
        cur = self.head
        for i in range(self.level, -1, -1):
            while cur.forward[i] and cur.forward[i].key < key:
                cur = cur.forward[i]
            update[i] = cur
        nxt = cur.forward[0]
        if nxt and nxt.key == key:
            nxt.value = value
            return
        level = self._rand_level()
        if level > self.level:
            for i in range(self.level + 1, level + 1):
                update[i] = self.head
            self.level = level
        node = self.Node(key, value, level)
        for i in range(level + 1):
            node.forward[i] = update[i].forward[i]
            update[i].forward[i] = node
        self.size += 1

    def delete(self, key):
        update = [self.head] * (self.MAX_LEVEL + 1)
        cur = self.head
        for i in range(self.level, -1, -1):
            while cur.forward[i] and cur.forward[i].key < key:
                cur = cur.forward[i]
            update[i] = cur
        target = cur.forward[0]
        if not target or target.key != key:
            return False
        for i in range(self.level + 1):
            if update[i].forward[i] is not target:
                break
            update[i].forward[i] = target.forward[i]
        while self.level > 0 and self.head.forward[self.level] is None:
            self.level -= 1
        self.size -= 1
        return True

    def items(self):
        out, cur = [], self.head.forward[0]
        while cur:
            out.append((cur.key, cur.value))
            cur = cur.forward[0]
        return out

    def range_query(self, lo, hi):
        out, cur = [], self.head
        for i in range(self.level, -1, -1):
            while cur.forward[i] and cur.forward[i].key < lo:
                cur = cur.forward[i]
        cur = cur.forward[0]
        while cur and cur.key <= hi:
            out.append((cur.key, cur.value))
            cur = cur.forward[0]
        return out


def main():
    sl = SkipList()
    for k in [5, 1, 9, 3, 7, 2, 8, 6, 4, 0]:
        sl.insert(k, k * k)
    print(sl.size, sl.level)
    print(sl.items())
    print(sl.search(7), sl.search(100))
    print(sl.range_query(3, 6))
    sl.delete(5)
    print(sl.items())


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
10 3
[(0, 0), (1, 1), (2, 4), (3, 9), (4, 16), (5, 25), (6, 36), (7, 49), (8, 64), (9, 81)]
49 None
[(3, 9), (4, 16), (5, 25), (6, 36)]
[(0, 0), (1, 1), (2, 4), (3, 9), (4, 16), (6, 36), (7, 49), (8, 64), (9, 81)]
```

### 修复方向

`self.Node` 取不到嵌套类。修类体嵌套类绑定。

---

## 042 布隆过滤器

- 分类：**其他语义差异**
- MiniPy 状态：执行完成，但输出与 CPython 不一致
- 耗时：28328.14 ms

### 程序源码

```python
class BloomFilter:
    def __init__(self, bits, hashes):
        self.size = bits
        self.hashes = hashes
        self.bits = [0] * bits
        self.added = 0

    def _positions(self, item):
        h1 = 2166136261
        h2 = 0
        for ch in item:
            h1 = ((h1 ^ ord(ch)) * 16777619) & 0xFFFFFFFF
            h2 = (h2 * 131 + ord(ch)) & 0xFFFFFFFF
        for i in range(self.hashes):
            yield (h1 + i * h2 + i * i) % self.size

    def add(self, item):
        for p in self._positions(item):
            self.bits[p] = 1
        self.added += 1

    def __contains__(self, item):
        return all(self.bits[p] for p in self._positions(item))

    def fill_ratio(self):
        return sum(self.bits) / self.size

    def estimate_fpr(self):
        return self.fill_ratio() ** self.hashes


def main():
    bf = BloomFilter(1024, 4)
    words = ["alpha", "beta", "gamma", "delta", "epsilon"]
    for w in words:
        bf.add(w)
    for w in words:
        print(w, w in bf)
    false_positives = 0
    for i in range(500):
        probe = "miss" + str(i)
        if probe in bf:
            false_positives += 1
    print("added:", bf.added)
    print("fill:", round(bf.fill_ratio(), 4))
    print("false positives:", false_positives)
    print("estimated fpr:", round(bf.estimate_fpr(), 4))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
alpha True
beta True
gamma True
delta True
epsilon True
added: 5
fill: 0.0195
false positives: 500
estimated fpr: 0.0
```

### 预期输出（CPython 3.14.10）

```text
alpha True
beta True
gamma True
delta True
epsilon True
added: 5
fill: 0.0195
false positives: 0
estimated fpr: 0.0
```

### 修复方向

`probe in bf` 全部返回 True（false positives 500/500），`__contains__` + 生成器方法 `_positions` 的成员测试错误。修复 `in` 对 `__contains__` 的调用及生成器迭代结果。

---

## 043 Bellman-Ford 与 Floyd-Warshall

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`TypeError: list index must be an integer`
- 耗时：1792.97 ms

### 程序源码

```python
INF = float("inf")


def bellman_ford(n, edges, start):
    dist = [INF] * n
    dist[start] = 0
    prev = [None] * n
    for _ in range(n - 1):
        changed = False
        for u, v, w in edges:
            if dist[u] != INF and dist[u] + w < dist[v]:
                dist[v] = dist[u] + w
                prev[v] = u
                changed = True
        if not changed:
            break
    for u, v, w in edges:
        if dist[u] != INF and dist[u] + w < dist[v]:
            return None, None
    return dist, prev


def reconstruct(prev, target):
    if prev[target] is None and prev[target] != 0:
        pass
    path, cur = [], target
    while cur is not None:
        path.append(cur)
        cur = prev[cur]
    return path[::-1]


def reachable_paths(n, edges, start):
    dist, prev = bellman_ford(n, edges, start)
    if dist is None:
        return None
    out = []
    for node in range(n):
        if dist[node] == INF:
            out.append((node, None, None))
        else:
            out.append((node, dist[node], reconstruct(prev, node)))
    return out


def floyd_warshall(matrix):
    n = len(matrix)
    dist = [row[:] for row in matrix]
    for k in range(n):
        for i in range(n):
            if dist[i][k] == INF:
                continue
            for j in range(n):
                via = dist[i][k] + dist[k][j]
                if via < dist[i][j]:
                    dist[i][j] = via
    return dist


def negative_cycle(matrix):
    d = floyd_warshall(matrix)
    return [i for i in range(len(d)) if d[i][i] < 0]


def main():
    edges = [(0, 1, 4), (0, 2, 5), (1, 2, -3), (2, 3, 2), (1, 3, 6), (3, 4, 1)]
    n = 5
    result = reachable_paths(n, edges, 0)
    for node, d, path in result:
        print(node, d, path)

    print(bellman_ford(n, edges + [(3, 1, -10)], 0))

    mat = [
        [0, 3, INF, 7],
        [8, 0, 2, INF],
        [5, INF, 0, 1],
        [2, INF, INF, 0],
    ]
    fw = floyd_warshall(mat)
    for row in fw:
        print(["INF" if v == INF else v for v in row])
    print("negative cycles:", negative_cycle(mat))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
0 0 [0]
1 4 [0, 1]
2 1 [0, 1, 2]
3 3 [0, 1, 2, 3]
4 4 [0, 1, 2, 3, 4]
(None, None)
[0, 3, 5, 6]
[5, 0, 2, 3]
[3, 6, 0, 1]
[2, 5, 7, 0]
negative cycles: []
```

### 修复方向

第 26 行 `path, cur = [], target` 使 `cur` 变成列表，随后 `prev[cur]` 报“list index must be an integer”。修复多重赋值。

---

## 045 散列表（线性探测 + 扩容 + 删除搬运）

- 分类：**模块/内置能力**
- MiniPy 异常：`NameError: name 'object' is not defined`
- 耗时：695.89 ms

### 程序源码

```python
class HashTable:
    EMPTY = object()
    TOMB = object()

    def __init__(self, capacity=8):
        self.capacity = capacity
        self.slots = [self.EMPTY] * capacity
        self.size = 0
        self.probes = 0

    def _hash(self, key):
        h = 2166136261
        for ch in repr((type(key).__name__, key)):
            h = ((h ^ ord(ch)) * 16777619) & 0xFFFFFFFF
        return h

    def _find_slot(self, key):
        idx = self._hash(key) % self.capacity
        first_tomb = -1
        while True:
            self.probes += 1
            item = self.slots[idx]
            if item is self.EMPTY:
                return first_tomb if first_tomb >= 0 else idx, False
            if item is self.TOMB:
                if first_tomb < 0:
                    first_tomb = idx
            elif item[0] == key:
                return idx, True
            idx = (idx + 1) % self.capacity

    def _resize(self, new_capacity):
        old = self.slots
        self.capacity = new_capacity
        self.slots = [self.EMPTY] * new_capacity
        self.size = 0
        for item in old:
            if item is not self.EMPTY and item is not self.TOMB:
                self.put(item[0], item[1])

    def put(self, key, value):
        if (self.size + 1) * 4 >= self.capacity * 3:
            self._resize(self.capacity * 2)
        idx, found = self._find_slot(key)
        if not found:
            self.size += 1
        self.slots[idx] = (key, value)

    def get(self, key, default=None):
        idx, found = self._find_slot(key)
        return self.slots[idx][1] if found else default

    def remove(self, key):
        idx, found = self._find_slot(key)
        if not found:
            return False
        self.slots[idx] = self.TOMB
        self.size -= 1
        if self.size * 8 < self.capacity:
            self._resize(max(8, self.capacity // 2))
        return True

    def keys(self):
        return [item[0] for item in self.slots
                if item is not self.EMPTY and item is not self.TOMB]

    def load_factor(self):
        return self.size / self.capacity


def main():
    ht = HashTable()
    for i in range(50):
        ht.put("key" + str(i), i * i)
    print("size:", ht.size, "capacity:", ht.capacity)
    print("load:", round(ht.load_factor(), 3))
    print(ht.get("key7"), ht.get("key49"), ht.get("nope"))
    ht.put("key7", -1)
    print(ht.get("key7"))
    for i in range(0, 30):
        ht.remove("key" + str(i))
    print("after removes:", ht.size, ht.capacity)
    print("sorted keys sample:", sorted(ht.keys())[:5])
    print("probes so far:", ht.probes)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
size: 50 capacity: 128
load: 0.391
49 2401 None
-1
after removes: 20 128
sorted keys sample: ['key30', 'key31', 'key32', 'key33', 'key34']
probes so far: 212
```

### 修复方向

内置名 `object` 未定义，`EMPTY = object()` 报 NameError（探针 object_builtin 复现）。补充 `object` 内置类型。

---

## 046 正则匹配引擎（`.` 与 `*`，带记忆化）

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`TypeError: can only concatenate list (not "int") to list`
- 耗时：15865.31 ms

### 程序源码

```python
def full_match(text, pattern):
    memo = {}

    def go(i, j):
        if (i, j) in memo:
            return memo[(i, j)]
        if j == len(pattern):
            result = i == len(text)
        else:
            first = i < len(text) and pattern[j] in (".", text[i])
            if j + 1 < len(pattern) and pattern[j + 1] == "*":
                result = go(i, j + 2) or (first and go(i + 1, j))
            else:
                result = first and go(i + 1, j + 1)
        memo[(i, j)] = result
        return result

    return go(0, 0)


def search(text, pattern):
    for start in range(len(text) + 1):
        if match_from(text, pattern, start):
            return start
    return -1


def match_from(text, pattern, start):
    memo = {}

    def go(i, j):
        if (i, j) in memo:
            return memo[(i, j)]
        if j == len(pattern):
            result = True
        else:
            first = i < len(text) and pattern[j] in (".", text[i])
            if j + 1 < len(pattern) and pattern[j + 1] == "*":
                result = go(i, j + 2) or (first and go(i + 1, j))
            else:
                result = first and go(i + 1, j + 1)
        memo[(i, j)] = result
        return result

    return go(start, 0)


def find_all(text, pattern):
    out, i = [], 0
    while i <= len(text):
        if match_from(text, pattern, i):
            out.append(i)
        i += 1
    return out


def main():
    pairs = [
        ("aa", "a"),
        ("aa", "a*"),
        ("ab", ".*"),
        ("aab", "c*a*b"),
        ("mississippi", "mis*is*p*."),
        ("abc", "a.c"),
        ("aaa", "a*a"),
        ("", "a*"),
        ("", "."),
    ]
    for text, pat in pairs:
        print("{!r:16} {!r:16} {}".format(text, pat, full_match(text, pat)))
    print("search:", search("xxabcxx", "abc"))
    print("find_all:", find_all("aaaa", "aa"))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
'aa'             'a'              False
'aa'             'a*'             True
'ab'             '.*'             True
'aab'            'c*a*b'          True
'mississippi'    'mis*is*p*.'     False
'abc'            'a.c'            True
'aaa'            'a*a'            True
''               'a*'             True
''               '.'              False
search: 2
```

### 预期输出（CPython 3.14.10）

```text
'aa'             'a'              False
'aa'             'a*'             True
'ab'             '.*'             True
'aab'            'c*a*b'          True
'mississippi'    'mis*is*p*.'     False
'abc'            'a.c'            True
'aaa'            'a*a'            True
''               'a*'             True
''               '.'              False
search: 2
find_all: [0, 1, 2]
```

### 修复方向

`out, i = [], 0` 触发别名缺陷，导致“list + int”。修复多重赋值。

---

## 052 单调栈与单调队列

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`TypeError: '<' not supported between instances of 'list' and 'int'`
- 耗时：4780.24 ms

### 程序源码

```python
def next_greater(nums):
    out = [-1] * len(nums)
    stack = []
    for i, v in enumerate(nums):
        while stack and nums[stack[-1]] < v:
            out[stack.pop()] = v
        stack.append(i)
    return out


def daily_temperatures(temps):
    out = [0] * len(temps)
    stack = []
    for i, t in enumerate(temps):
        while stack and temps[stack[-1]] < t:
            j = stack.pop()
            out[j] = i - j
        stack.append(i)
    return out


def largest_rectangle(heights):
    stack, best = [], 0
    for i, h in enumerate(heights + [0]):
        while stack and heights[stack[-1]] > h:
            height = heights[stack.pop()]
            width = i if not stack else i - stack[-1] - 1
            best = max(best, height * width)
        stack.append(i)
    return best


def sliding_max(nums, k):
    from collections import deque
    dq, out = deque(), []
    for i, v in enumerate(nums):
        while dq and nums[dq[-1]] <= v:
            dq.pop()
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out


def main():
    print(next_greater([2, 1, 2, 4, 3]))
    print(daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]))
    print(largest_rectangle([2, 1, 5, 6, 2, 3]))
    print(sliding_max([1, 3, -1, -3, 5, 3, 6, 7], 3))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
[4, 2, 4, -1, -1]
[1, 1, 4, 2, 1, 1, 0, 0]
```

### 预期输出（CPython 3.14.10）

```text
[4, 2, 4, -1, -1]
[1, 1, 4, 2, 1, 1, 0, 0]
10
[3, 3, 5, 5, 6, 7]
```

### 修复方向

`stack, best = [], 0` 使 `best` 变成列表，`max(best, height * width)` 报“list 与 int 不能比较”。修复多重赋值。

---

## 056 大整数运算

- 分类：**其他语义差异**
- MiniPy 状态：执行完成，但输出与 CPython 不一致
- 耗时：37115.91 ms

### 程序源码

```python
class BigInt:
    def __init__(self, value=0):
        if isinstance(value, str):
            value = value.strip()
            sign = -1 if value.startswith("-") else 1
            digits = value.lstrip("+-").lstrip("0") or "0"
            self.digits = [int(ch) for ch in reversed(digits)]
            self.negative = sign < 0 and digits != "0"
        else:
            self.digits = [int(ch) for ch in reversed(str(abs(value)))]
            self.negative = value < 0 and value != 0

    def _cmp_abs(self, other):
        if len(self.digits) != len(other.digits):
            return 1 if len(self.digits) > len(other.digits) else -1
        for a, b in zip(reversed(self.digits), reversed(other.digits)):
            if a != b:
                return 1 if a > b else -1
        return 0

    def _add_abs(self, other):
        out, carry = [], 0
        for i in range(max(len(self.digits), len(other.digits))):
            a = self.digits[i] if i < len(self.digits) else 0
            b = other.digits[i] if i < len(other.digits) else 0
            carry, digit = divmod(a + b + carry, 10)
            out.append(digit)
        if carry:
            out.append(carry)
        result = BigInt(0)
        result.digits = out
        return result

    def _sub_abs(self, other):
        out, borrow = [], 0
        for i in range(len(self.digits)):
            a = self.digits[i]
            b = other.digits[i] if i < len(other.digits) else 0
            diff = a - b - borrow
            if diff < 0:
                diff += 10
                borrow = 1
            else:
                borrow = 0
            out.append(diff)
        while len(out) > 1 and out[-1] == 0:
            out.pop()
        result = BigInt(0)
        result.digits = out
        return result

    def __add__(self, other):
        other = BigInt(other) if not isinstance(other, BigInt) else other
        if self.negative == other.negative:
            result = self._add_abs(other)
            result.negative = self.negative and result.digits != [0]
            return result
        cmp = self._cmp_abs(other)
        if cmp == 0:
            return BigInt(0)
        if cmp > 0:
            result = self._sub_abs(other)
            result.negative = self.negative
        else:
            result = other._sub_abs(self)
            result.negative = other.negative
        return result

    def __sub__(self, other):
        other = BigInt(other) if not isinstance(other, BigInt) else other
        flipped = BigInt(0)
        flipped.digits = list(other.digits)
        flipped.negative = not other.negative and other.digits != [0]
        return self + flipped

    def __mul__(self, other):
        other = BigInt(other) if not isinstance(other, BigInt) else other
        out = [0] * (len(self.digits) + len(other.digits))
        for i, a in enumerate(self.digits):
            carry = 0
            for j, b in enumerate(other.digits):
                carry, out[i + j] = divmod(out[i + j] + a * b + carry, 10)
            out[i + len(other.digits)] += carry
        result = BigInt(0)
        result.digits = out
        while len(result.digits) > 1 and result.digits[-1] == 0:
            result.digits.pop()
        result.negative = (self.negative != other.negative) and result.digits != [0]
        return result

    def __pow__(self, exp):
        result, base = BigInt(1), self
        while exp > 0:
            if exp & 1:
                result = result * base
            base = base * base
            exp >>= 1
        return result

    def __eq__(self, other):
        other = BigInt(other) if not isinstance(other, BigInt) else other
        return self.digits == other.digits and self.negative == other.negative

    def __lt__(self, other):
        other = BigInt(other) if not isinstance(other, BigInt) else other
        if self.negative != other.negative:
            return self.negative
        cmp = self._cmp_abs(other)
        return cmp < 0 if not self.negative else cmp > 0

    def __repr__(self):
        sign = "-" if self.negative else ""
        return sign + "".join(str(d) for d in reversed(self.digits))


def fact_big(n):
    result = BigInt(1)
    for i in range(2, n + 1):
        result = result * i
    return result


def main():
    a = BigInt("123456789987654321")
    b = BigInt("987654321123456789")
    print(a + b)
    print(a - b)
    print(b - a)
    print(a * a)
    print(BigInt(2) ** 100)
    print(fact_big(30))
    print(BigInt("-100") + BigInt("100"))
    print(a < b, b < a, a == BigInt("123456789987654321"))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
1111111111111111110
-864197531135802468
864197531135802468
11100000000000000000000000000
0
0
0
True False True
```

### 预期输出（CPython 3.14.10）

```text
1111111111111111110
-864197531135802468
864197531135802468
15241578994055784200731595789971041
1267650600228229401496703205376
265252859812191058636308480000000
0
True False True
```

### 修复方向

BigInt 乘法/幂输出错误（如 `11100000000000000000000000`、`000`、后续全 0）。检查 `result.digits = out` 的列表引用是否被复制、`_mul_abs` 的进位与位数，以及属性列表元素读写是否保持引用。

---

## 057 表达式求值（变量 + 函数 + 递归下降）

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`TypeError: can only concatenate list (not "int") to list`
- 耗时：10340.52 ms

### 程序源码

```python
class Env:
    def __init__(self, parent=None):
        self.vars = {}
        self.funcs = {}
        self.parent = parent

    def get(self, name):
        if name in self.vars:
            return self.vars[name]
        if self.parent:
            return self.parent.get(name)
        raise NameError("undefined: " + name)


def lex(s):
    out, i = [], 0
    while i < len(s):
        c = s[i]
        if c.isspace():
            i += 1
        elif c.isdigit() or (c == "." and i + 1 < len(s) and s[i + 1].isdigit()):
            j = i
            while j < len(s) and (s[j].isdigit() or s[j] == "."):
                j += 1
            token = s[i:j]
            out.append(("num", float(token) if "." in token else int(token)))
            i = j
        elif c.isalpha() or c == "_":
            j = i
            while j < len(s) and (s[j].isalnum() or s[j] == "_"):
                j += 1
            out.append(("name", s[i:j]))
            i = j
        elif s.startswith("==", i) or s.startswith("!=", i):
            out.append(("op", s[i:i + 2]))
            i += 2
        else:
            out.append(("op", c))
            i += 1
    return out


class Evaluator:
    def __init__(self, tokens, env):
        self.toks = tokens
        self.pos = 0
        self.env = env

    def peek(self):
        return self.toks[self.pos] if self.pos < len(self.toks) else (None, None)

    def eat(self, kind=None, val=None):
        t = self.peek()
        if kind and t[0] != kind:
            raise SyntaxError("expected " + kind + " got " + str(t))
        if val is not None and t[1] != val:
            raise SyntaxError("expected " + str(val) + " got " + str(t))
        self.pos += 1
        return t

    def parse(self):
        node = self.expr()
        if self.pos != len(self.toks):
            raise SyntaxError("trailing tokens")
        return node

    def expr(self):
        node = self.cmp()
        while self.peek() in (("op", "+"), ("op", "-")):
            op = self.eat()[1]
            node = (op, node, self.cmp())
        return node

    def cmp(self):
        node = self.term()
        while self.peek() in (("op", "=="), ("op", "!=")):
            op = self.eat()[1]
            node = (op, node, self.term())
        return node

    def term(self):
        node = self.unary()
        while self.peek() in (("op", "*"), ("op", "/"), ("op", "%")):
            op = self.eat()[1]
            node = (op, node, self.unary())
        return node

    def unary(self):
        if self.peek() == ("op", "-"):
            self.eat()
            return ("neg", self.unary())
        if self.peek() == ("op", "("):
            self.eat()
            node = self.expr()
            self.eat("op", ")")
            return node
        return self.atom()

    def atom(self):
        t = self.peek()
        if t[0] == "num":
            self.eat()
            return ("lit", t[1])
        if t[0] == "name":
            self.eat()
            if self.peek() == ("op", "("):
                self.eat()
                args = []
                if self.peek() != ("op", ")"):
                    args.append(self.expr())
                    while self.peek() == ("op", ","):
                        self.eat()
                        args.append(self.expr())
                self.eat("op", ")")
                return ("call", t[1], args)
            return ("var", t[1])
        raise SyntaxError("unexpected " + str(t))


def eval_node(node, env):
    kind = node[0]
    if kind == "lit":
        return node[1]
    if kind == "var":
        return env.get(node[1])
    if kind == "neg":
        return -eval_node(node[1], env)
    if kind == "call":
        name, args = node[1], node[2]
        if name not in env.funcs:
            raise NameError("no function " + name)
        return env.funcs[name](*[eval_node(a, env) for a in args])
    left, right = eval_node(node[1], env), eval_node(node[2], env)
    if kind == "+":
        return left + right
    if kind == "-":
        return left - right
    if kind == "*":
        return left * right
    if kind == "/":
        return left / right
    if kind == "%":
        return left % right
    if kind == "==":
        return int(left == right)
    if kind == "!=":
        return int(left != right)
    raise SyntaxError("bad node " + kind)


def make_env():
    env = Env()
    env.vars.update({"pi": 3.14159, "e": 2.71828, "x": 10, "y": 3})
    env.funcs.update({
        "max": max,
        "min": min,
        "abs": abs,
        "sqrt": lambda v: v ** 0.5,
        "hypot": lambda a, b: (a * a + b * b) ** 0.5,
    })
    return env


def main():
    env = make_env()
    exprs = [
        "1 + 2 * 3",
        "(1 + 2) * 3",
        "x + y * 2",
        "-x + abs(-5)",
        "max(x, y, 20) + min(1, 2)",
        "sqrt(16) + hypot(3, 4)",
        "x % y == 1",
        "pi * 2",
        "1 + 2 * 3 - 4 / 2 % 3",
    ]
    for e in exprs:
        value = eval_node(Evaluator(lex(e), env).parse(), env)
        print("{:32} = {}".format(e, value))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
1 + 2 * 3                        = 7
```

### 预期输出（CPython 3.14.10）

```text
1 + 2 * 3                        = 7
(1 + 2) * 3                      = 9
x + y * 2                        = 16
-x + abs(-5)                     = -5
max(x, y, 20) + min(1, 2)        = 21
sqrt(16) + hypot(3, 4)           = 9.0
x % y == 1                       = 1
pi * 2                           = 6.28318
1 + 2 * 3 - 4 / 2 % 3            = 5.0
```

### 修复方向

`out, i = [], 0` 触发别名缺陷，报“list + int”。修复多重赋值。

---

## 058 字节码虚拟机

- 分类：**示例自身错误**
- MiniPy 异常：`TypeError: too many positional arguments`
- 耗时：7546.92 ms

### 程序源码

```python
class VM:
    def __init__(self):
        self.stack = []
        self.vars = {}
        self.call_stack = []
        self.pc = 0
        self.program = []
        self.output = []
        self.steps = 0
        self.instructions = {
            "PUSH": self.op_push,
            "POP": self.op_pop,
            "LOAD": self.op_load,
            "STORE": self.op_store,
            "ADD": self.op_add,
            "SUB": self.op_sub,
            "MUL": self.op_mul,
            "DIV": self.op_div,
            "MOD": self.op_mod,
            "NEG": self.op_neg,
            "CMP": self.op_cmp,
            "JMP": self.op_jmp,
            "JZ": self.op_jz,
            "JNZ": self.op_jnz,
            "CALL": self.op_call,
            "RET": self.op_ret,
            "PRINT": self.op_print,
            "DUP": self.op_dup,
            "SWAP": self.op_swap,
            "HALT": self.op_halt,
        }
        self.halted = False

    def op_push(self, arg):
        self.stack.append(arg)

    def op_pop(self):
        self.stack.pop()

    def op_load(self, name):
        if name not in self.vars:
            raise NameError("undefined variable " + name)
        self.stack.append(self.vars[name])

    def op_store(self, name):
        self.vars[name] = self.stack.pop()

    def op_add(self):
        b, a = self.stack.pop(), self.stack.pop()
        self.stack.append(a + b)

    def op_sub(self):
        b, a = self.stack.pop(), self.stack.pop()
        self.stack.append(a - b)

    def op_mul(self):
        b, a = self.stack.pop(), self.stack.pop()
        self.stack.append(a * b)

    def op_div(self):
        b, a = self.stack.pop(), self.stack.pop()
        self.stack.append(a // b)

    def op_mod(self):
        b, a = self.stack.pop(), self.stack.pop()
        self.stack.append(a % b)

    def op_neg(self):
        self.stack.append(-self.stack.pop())

    def op_cmp(self):
        b, a = self.stack.pop(), self.stack.pop()
        self.stack.append(int(a < b) - int(a > b))

    def op_jmp(self, target):
        self.pc = target

    def op_jz(self, target):
        if self.stack.pop() == 0:
            self.pc = target

    def op_jnz(self, target):
        if self.stack.pop() != 0:
            self.pc = target

    def op_call(self, target):
        self.call_stack.append(self.pc)
        self.pc = target

    def op_ret(self):
        self.pc = self.call_stack.pop()

    def op_print(self):
        self.output.append(str(self.stack[-1]))

    def op_dup(self):
        self.stack.append(self.stack[-1])

    def op_swap(self):
        self.stack[-1], self.stack[-2] = self.stack[-2], self.stack[-1]

    def op_halt(self):
        self.halted = True

    def run(self, program, budget=10000):
        self.program = program
        self.pc = 0
        self.halted = False
        self.steps = 0
        while not self.halted and self.pc < len(program) and self.steps < budget:
            op, arg = program[self.pc]
            self.pc += 1
            if op not in self.instructions:
                raise RuntimeError("unknown opcode " + op)
            self.instructions[op](arg)
            self.steps += 1
        return self.output


def factorial_program():
    return [
        ("PUSH", 6),
        ("STORE", "n"),
        ("PUSH", 1),
        ("STORE", "acc"),
        ("LOAD", "n"),
        ("JZ", 17),
        ("LOAD", "acc"),
        ("LOAD", "n"),
        ("MUL", None),
        ("STORE", "acc"),
        ("LOAD", "n"),
        ("PUSH", 1),
        ("SUB", None),
        ("STORE", "n"),
        ("JMP", 4),
        ("LOAD", "acc"),
        ("PRINT", None),
        ("HALT", None),
    ]


def fib_program():
    return [
        ("PUSH", 10),
        ("STORE", "n"),
        ("PUSH", 0),
        ("STORE", "a"),
        ("PUSH", 1),
        ("STORE", "b"),
        ("PUSH", 0),
        ("STORE", "i"),
        ("LOAD", "i"),
        ("LOAD", "n"),
        ("CMP", None),
        ("JZ", 30),
        ("LOAD", "a"),
        ("LOAD", "b"),
        ("ADD", None),
        ("STORE", "tmp"),
        ("LOAD", "b"),
        ("STORE", "a"),
        ("LOAD", "tmp"),
        ("STORE", "b"),
        ("LOAD", "i"),
        ("PUSH", 1),
        ("ADD", None),
        ("STORE", "i"),
        ("JMP", 8),
        ("LOAD", "a"),
        ("PRINT", None),
        ("HALT", None),
    ]


def sum_program():
    return [
        ("PUSH", 0),
        ("STORE", "total"),
        ("PUSH", 1),
        ("STORE", "k"),
        ("LOAD", "k"),
        ("PUSH", 11),
        ("CMP", None),
        ("JZ", 22),
        ("LOAD", "total"),
        ("LOAD", "k"),
        ("ADD", None),
        ("STORE", "total"),
        ("LOAD", "k"),
        ("PUSH", 1),
        ("ADD", None),
        ("STORE", "k"),
        ("JMP", 4),
        ("LOAD", "total"),
        ("PRINT", None),
        ("HALT", None),
    ]


def main():
    for name, prog in [("factorial", factorial_program()),
                       ("fib", fib_program()),
                       ("sum", sum_program())]:
        vm = VM()
        result = vm.run(prog)
        print(name, "=>", result, "steps", vm.steps, "stack", vm.stack)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

CPython 异常：`TypeError: VM.op_mul() takes 1 positional argument but 2 were given`

### 修复方向

示例的 `run()` 对所有指令都传 `arg`，CPython 同样抛 TypeError；MiniPy 也报 TypeError（措辞不同），无输出。建议修文档示例（按指令有无参数分派），MiniPy 无需修改。

---

## 060 字符串小工具

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`AttributeError: 'int' object has no attribute 'append'`
- 耗时：6507.82 ms

### 程序源码

```python
def is_palindrome(s):
    cleaned = [ch.lower() for ch in s if ch.isalnum()]
    return cleaned == cleaned[::-1]


def caesar(text, shift):
    out = []
    for ch in text:
        if ch.islower():
            out.append(chr((ord(ch) - 97 + shift) % 26 + 97))
        elif ch.isupper():
            out.append(chr((ord(ch) - 65 + shift) % 26 + 65))
        else:
            out.append(ch)
    return "".join(out)


def char_counts(s):
    counts = {}
    for ch in s.lower():
        if ch.isalpha():
            counts[ch] = counts.get(ch, 0) + 1
    return counts


def is_anagram(a, b):
    return char_counts(a) == char_counts(b)


def compress(s):
    if not s:
        return ""
    out, prev, count = [], s[0], 1
    for ch in s[1:]:
        if ch == prev:
            count += 1
        else:
            out.append(prev + (str(count) if count > 1 else ""))
            prev, count = ch, 1
    out.append(prev + (str(count) if count > 1 else ""))
    return "".join(out)


def title_case(s):
    return " ".join(w[:1].upper() + w[1:].lower() for w in s.split())


def main():
    print(is_palindrome("A man, a plan, a canal: Panama"))
    print(caesar("Attack at Dawn!", 3))
    print(caesar(caesar("Attack at Dawn!", 3), -3))
    print(is_anagram("listen", "silent"))
    print(compress("aaabbbccccd"))
    print(title_case("hello WORLD from python"))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
True
Dwwdfn dw Gdzq!
Attack at Dawn!
True
```

### 预期输出（CPython 3.14.10）

```text
True
Dwwdfn dw Gdzq!
Attack at Dawn!
True
a3b3c4d
Hello World From Python
```

### 修复方向

`out, prev, count = [], s[0], 1` 使三个目标共享列表，后续在 int 上调用 append。修复多重赋值。

---

## 064 简单解析：CSV 与键值配置

- 分类：**语法/解析限制**
- MiniPy 异常：`SyntaxError: missing expression`
- 耗时：6956.85 ms

### 程序源码

```python
def parse_csv_line(line):
    fields, buf, in_quotes = [], [], False
    i = 0
    while i < len(line):
        ch = line[i]
        if in_quotes:
            if ch == '"':
                if i + 1 < len(line) and line[i + 1] == '"':
                    buf.append('"')
                    i += 1
                else:
                    in_quotes = False
            else:
                buf.append(ch)
        else:
            if ch == '"':
                in_quotes = True
            elif ch == ",":
                fields.append("".join(buf))
                buf = []
            else:
                buf.append(ch)
        i += 1
    fields.append("".join(buf))
    return fields


def parse_csv(text):
    rows = []
    for line in text.strip().splitlines():
        if line.strip():
            rows.append(parse_csv_line(line))
    return rows


def parse_config(text):
    config, section = {}, "default"
    config[section] = {}
    for raw in text.splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or line.startswith(";"):
            continue
        if line.startswith("[") and line.endswith("]"):
            section = line[1:-1].strip()
            config.setdefault(section, {})
            continue
        if "=" in line:
            key, value = line.split("=", 1)
            config[section][key.strip()] = value.strip()
    return config


def table(rows, width=12):
    lines = []
    for row in rows:
        lines.append(" | ".join(str(c).ljust(width) for c in row))
    return "\n".join(lines)


def main():
    csv_text = 'name,age,city\n"Smith, Bob",30,NYC\n"Ann ""A"" Lee",25,LA\n'
    rows = parse_csv(csv_text)
    print(table(rows, 10))

    cfg_text = """
    # global settings
    debug = true
    [server]
    host = localhost
    port = 8080
    [db]
    name = test
    """
    config = parse_config(cfg_text)
    for section, values in config.items():
        print(section, sorted(values.items()))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
name,age,city
NYC
LA
```

### 预期输出（CPython 3.14.10）

```text
name       | age        | city      
Smith, Bob | 30         | NYC       
Ann "A" Lee | 25         | LA        
default [('debug', 'true')]
server [('host', 'localhost'), ('port', '8080')]
db [('name', 'test')]
```

### 修复方向

`if '=' in line:` 中字符串字面量 `'='` 作为 `in` 的左操作数即触发 `SyntaxError: missing expression`（探针 V2 复现，无需其他代码）。修复词法/比较表达式对 `'='` 字面量的处理；另 `fields, buf, in_quotes = [], [], False` 也有别名风险。

---

## 065 小游戏逻辑：井字棋与生命游戏

- 分类：**生成器/join**
- MiniPy 状态：执行完成，但输出与 CPython 不一致
- 耗时：34079.2 ms

### 程序源码

```python
def tic_tac_toe_winner(board):
    lines = []
    lines.extend(board)
    lines.extend([[board[r][c] for r in range(3)] for c in range(3)])
    lines.append([board[i][i] for i in range(3)])
    lines.append([board[i][2 - i] for i in range(3)])
    for line in lines:
        if line[0] != "." and line.count(line[0]) == 3:
            return line[0]
    if all(board[r][c] != "." for r in range(3) for c in range(3)):
        return "draw"
    return None


def life_step(grid):
    rows, cols = len(grid), len(grid[0])
    out = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            live = 0
            for dr in (-1, 0, 1):
                for dc in (-1, 0, 1):
                    if dr == 0 and dc == 0:
                        continue
                    nr, nc = r + dr, c + dc
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc]:
                        live += 1
            if grid[r][c]:
                out[r][c] = 1 if live in (2, 3) else 0
            else:
                out[r][c] = 1 if live == 3 else 0
    return out


def render(grid):
    return "\n".join("".join("#" if v else "." for v in row) for row in grid)


def main():
    board = [
        ["X", "O", "X"],
        ["X", "O", "O"],
        ["X", ".", "."],
    ]
    print("winner:", tic_tac_toe_winner(board))

    grid = [
        [0, 1, 0, 0, 0],
        [0, 0, 1, 0, 0],
        [1, 1, 1, 0, 0],
        [0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0],
    ]
    for gen in range(4):
        print("generation", gen)
        print(render(grid))
        grid = life_step(grid)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
winner: X
generation 0
.#.....#..###............
generation 1
.....#.#...##...#........
generation 2
.......#..#.#...##.......
generation 3
......#.....##..##.......
```

### 预期输出（CPython 3.14.10）

```text
winner: X
generation 0
.#...
..#..
###..
.....
.....
generation 1
.....
#.#..
.##..
.#...
.....
generation 2
.....
..#..
#.#..
.##..
.....
generation 3
.....
.#...
..##.
.##..
.....
```

### 修复方向

`"\n".join("".join(...) for row in grid)`：外层 join 的分隔符丢失，5 行棋盘被拼成一行（探针 J4 复现 `abcd`）。修复 join 对生成器表达式的逐元素求值与分隔符保留。

---

## 070 日历渲染

- 分类：**其他语义差异**
- MiniPy 异常：`IndexError: list index out of range`
- 耗时：10427.44 ms

### 程序源码

```python
MONTH_NAMES = ["January", "February", "March", "April", "May", "June",
               "July", "August", "September", "October", "November", "December"]
MONTH_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]


def is_leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)


def days_in_month(year, month):
    if month == 2 and is_leap(year):
        return 29
    return MONTH_DAYS[month - 1]


def weekday(year, month, day):
    y, m = year, month
    if m < 3:
        m += 12
        y -= 1
    k, j = y % 100, y // 100
    h = (day + 13 * (m + 1) // 5 + k + k // 4 + j // 4 + 5 * j) % 7
    return (h + 6) % 7


def render_month(year, month):
    lines = ["{} {}".format(MONTH_NAMES[month - 1], year).center(20),
             "Su Mo Tu We Th Fr Sa"]
    row = ["  "] * weekday(year, month, 1)
    for day in range(1, days_in_month(year, month) + 1):
        row.append("{:2}".format(day))
        if len(row) == 7:
            lines.append(" ".join(row))
            row = []
    if row:
        lines.append(" ".join(row))
    return lines


def render_year(year, per_row=3):
    blocks = [render_month(year, m) for m in range(1, 13)]
    out = []
    for start in range(0, 12, per_row):
        group = blocks[start:start + per_row]
        height = max(len(b) for b in group)
        for b in group:
            while len(b) < height:
                b.append("")
        for i in range(height):
            out.append("  ".join(b[i].ljust(20) for b in group))
        out.append("")
    return "\n".join(out)


def main():
    print("\n".join(render_month(2026, 12)))
    print()
    print(render_year(2026, 3))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
   December 2026    
Su Mo Tu We Th Fr Sa
       1  2  3  4  5
 6  7  8  9 10 11 12
13 14 15 16 17 18 19
20 21 22 23 24 25 26
27 28 29 30 31

```

### 预期输出（CPython 3.14.10）

```text
   December 2026    
Su Mo Tu We Th Fr Sa
       1  2  3  4  5
 6  7  8  9 10 11 12
13 14 15 16 17 18 19
20 21 22 23 24 25 26
27 28 29 30 31

    January 2026         February 2026           March 2026     
Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa
             1  2  3   1  2  3  4  5  6  7   1  2  3  4  5  6  7
 4  5  6  7  8  9 10   8  9 10 11 12 13 14   8  9 10 11 12 13 14
11 12 13 14 15 16 17  15 16 17 18 19 20 21  15 16 17 18 19 20 21
18 19 20 21 22 23 24  22 23 24 25 26 27 28  22 23 24 25 26 27 28
25 26 27 28 29 30 31                        29 30 31            

     April 2026             May 2026             June 2026      
Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa
          1  2  3  4                  1  2      1  2  3  4  5  6
 5  6  7  8  9 10 11   3  4  5  6  7  8  9   7  8  9 10 11 12 13
12 13 14 15 16 17 18  10 11 12 13 14 15 16  14 15 16 17 18 19 20
19 20 21 22 23 24 25  17 18 19 20 21 22 23  21 22 23 24 25 26 27
26 27 28 29 30        24 25 26 27 28 29 30  28 29 30            
                      31                                        

     July 2026            August 2026          September 2026   
Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa
          1  2  3  4                     1         1  2  3  4  5
 5  6  7  8  9 10 11   2  3  4  5  6  7  8   6  7  8  9 10 11 12
12 13 14 15 16 17 18   9 10 11 12 13 14 15  13 14 15 16 17 18 19
19 20 21 22 23 24 25  16 17 18 19 20 21 22  20 21 22 23 24 25 26
26 27 28 29 30 31     23 24 25 26 27 28 29  27 28 29 30         
                      30 31                                     

    October 2026         November 2026         December 2026    
Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa  Su Mo Tu We Th Fr Sa
             1  2  3   1  2  3  4  5  6  7         1  2  3  4  5
 4  5  6  7  8  9 10   8  9 10 11 12 13 14   6  7  8  9 10 11 12
11 12 13 14 15 16 17  15 16 17 18 19 20 21  13 14 15 16 17 18 19
18 19 20 21 22 23 24  22 23 24 25 26 27 28  20 21 22 23 24 25 26
25 26 27 28 29 30 31  29 30                 27 28 29 30 31      

```

### 修复方向

`render_year` 抛 `IndexError: list index out of range`。重点检查 `while len(b) < height: b.append("")` 对“列表中的列表”的 append 是否真正生效（引用/拷贝语义），以及 `b[i]` 的越界。

---

## 071 矩阵工具

- 分类：**生成器/join**
- MiniPy 状态：执行完成，但输出与 CPython 不一致
- 耗时：12214.98 ms

### 程序源码

```python
def zeros(rows, cols):
    return [[0] * cols for _ in range(rows)]


def identity(n):
    return [[1 if i == j else 0 for j in range(n)] for i in range(n)]


def transpose(m):
    return [list(c) for c in zip(*m)]


def add(a, b):
    return [[x + y for x, y in zip(ra, rb)] for ra, rb in zip(a, b)]


def mul(a, b):
    bt = transpose(b)
    return [[sum(x * y for x, y in zip(row, col)) for col in bt] for row in a]


def power(m, exp):
    result = identity(len(m))
    base = [row[:] for row in m]
    while exp > 0:
        if exp & 1:
            result = mul(result, base)
        base = mul(base, base)
        exp >>= 1
    return result


def trace(m):
    return sum(m[i][i] for i in range(min(len(m), len(m[0]))))


def determinant(m):
    n = len(m)
    if n == 1:
        return m[0][0]
    if n == 2:
        return m[0][0] * m[1][1] - m[0][1] * m[1][0]
    total = 0
    for col in range(n):
        minor = [row[:col] + row[col + 1:] for row in m[1:]]
        total += ((-1) ** col) * m[0][col] * determinant(minor)
    return total


def rotate90(m):
    return [list(c[::-1]) for c in transpose(m)]


def show(m):
    width = max(len(str(v)) for row in m for v in row)
    return "\n".join(" ".join(str(v).rjust(width) for v in row) for row in m)


def main():
    a = [[1, 2], [3, 4]]
    b = [[5, 6], [7, 8]]
    print(show(add(a, b)))
    print(show(mul(a, b)))
    print(show(power(a, 3)))
    print("trace:", trace(a), "det:", determinant(a))
    print(show(rotate90([[1, 2, 3], [4, 5, 6]])))
    print(show(identity(3)))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
12
50
118
trace: 5 det: -2
3
1
```

### 预期输出（CPython 3.14.10）

```text
 6  8
10 12
19 22
43 50
 37  54
 81 118
trace: 5 det: -2
4 1
5 2
6 3
1 0 0
0 1 0
0 0 1
```

### 修复方向

`" ".join(str(v).rjust(width) for v in row)`：生成器表达式元素含方法调用时只保留最后一项（探针 J6：`' '.join(str(v).rjust(2) for v in [6, 8])` 输出 `8`）。修复 genexpr 的元素丢失问题。

---

## 072 ASCII 字符画

- 分类：**生成器/join**
- MiniPy 状态：执行完成，但输出与 CPython 不一致
- 耗时：24815.8 ms

### 程序源码

```python
class Canvas:
    def __init__(self, w, h, bg=" "):
        self.w, self.h = w, h
        self.grid = [[bg] * w for _ in range(h)]

    def set(self, x, y, ch="#"):
        if 0 <= x < self.w and 0 <= y < self.h:
            self.grid[y][x] = ch[0]

    def line(self, x0, y0, x1, y1, ch="#"):
        dx, dy = abs(x1 - x0), -abs(y1 - y0)
        sx = 1 if x0 < x1 else -1
        sy = 1 if y0 < y1 else -1
        err = dx + dy
        while True:
            self.set(x0, y0, ch)
            if x0 == x1 and y0 == y1:
                break
            e2 = 2 * err
            if e2 >= dy:
                err += dy
                x0 += sx
            if e2 <= dx:
                err += dx
                y0 += sy

    def rect(self, x, y, w, h, ch="#"):
        for i in range(w):
            self.set(x + i, y, ch)
            self.set(x + i, y + h - 1, ch)
        for j in range(h):
            self.set(x, y + j, ch)
            self.set(x + w - 1, y + j, ch)

    def circle(self, cx, cy, r, ch="#"):
        for y in range(cy - r, cy + r + 1):
            for x in range(cx - r, cx + r + 1):
                d2 = (x - cx) ** 2 + (y - cy) ** 2
                if (r - 0.5) ** 2 <= d2 <= (r + 0.5) ** 2:
                    self.set(x, y, ch)

    def render(self):
        return "\n".join("".join(row) for row in self.grid)


def main():
    c = Canvas(30, 12)
    c.rect(1, 1, 12, 8, "*")
    c.line(0, 0, 29, 11, "+")
    c.circle(22, 6, 4, "o")
    print(c.render())


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
++                             *++*********                  *  +++     *       ooooo      *     +++  *      oo   oo     *        ++*     oo     oo    *          +++   o       o    *          *  +++o       o    *          *     o+      o    ************     oo+++  oo                      oo  +oo                        ooooo ++                              ++
```

### 预期输出（CPython 3.14.10）

```text
++                            
 *++*********                 
 *  +++     *       ooooo     
 *     +++  *      oo   oo    
 *        ++*     oo     oo   
 *          +++   o       o   
 *          *  +++o       o   
 *          *     o+      o   
 ************     oo+++  oo   
                   oo  +oo    
                    ooooo ++  
                            ++
```

### 修复方向

`"\n".join("".join(row) for row in self.grid)`：与 065 相同，嵌套生成器 join 丢失换行，字符画被拼成一行。

---

## 073 简单密码：异或、栅栏、摩斯

- 分类：**生成器/join**
- MiniPy 异常：`SyntaxError: for <name> in ...`
- 耗时：4507.26 ms

### 程序源码

```python
def xor_hex(text, key):
    out = []
    for i, ch in enumerate(text):
        out.append("{:02x}".format(ord(ch) ^ ord(key[i % len(key)])))
    return "".join(out)


def xor_unhex(hexstr, key):
    raw = [int(hexstr[i:i + 2], 16) for i in range(0, len(hexstr), 2)]
    return "".join(chr(b ^ ord(key[i % len(key)])) for i, b in enumerate(raw))


def rail_encrypt(text, rails):
    if rails <= 1:
        return text
    fence = [[] for _ in range(rails)]
    rail, direction = 0, 1
    for ch in text:
        fence[rail].append(ch)
        if rail == 0:
            direction = 1
        elif rail == rails - 1:
            direction = -1
        rail += direction
    return "".join("".join(r) for r in fence)


def rail_decrypt(cipher, rails):
    if rails <= 1:
        return cipher
    pattern, rail, direction = [], 0, 1
    for _ in cipher:
        pattern.append(rail)
        if rail == 0:
            direction = 1
        elif rail == rails - 1:
            direction = -1
        rail += direction
    counts = [pattern.count(r) for r in range(rails)]
    chunks, idx = [], 0
    for c in counts:
        chunks.append(list(cipher[idx:idx + c]))
        idx += c
    pointers = [0] * rails
    out = []
    for r in pattern:
        out.append(chunks[r][pointers[r]])
        pointers[r] += 1
    return "".join(out)


MORSE = {
    "a": ".-", "b": "-...", "c": "-.-.", "d": "-..", "e": ".", "f": "..-.",
    "g": "--.", "h": "....", "i": "..", "j": ".---", "k": "-.-", "l": ".-..",
    "m": "--", "n": "-.", "o": "---", "p": ".--.", "q": "--.-", "r": ".-.",
    "s": "...", "t": "-", "u": "..-", "v": "...-", "w": ".--", "x": "-..-",
    "y": "-.--", "z": "--..", "0": "-----", "1": ".----", "2": "..---",
    "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...",
    "8": "---..", "9": "----.",
}


def to_morse(text):
    parts = []
    for ch in text.lower():
        if ch == " ":
            parts.append("/")
        elif ch in MORSE:
            parts.append(MORSE[ch])
    return " ".join(parts)


def from_morse(code):
    reverse = {v: k for k, v in MORSE.items()}
    out = []
    for token in code.split():
        if token == "/":
            out.append(" ")
        elif token in reverse:
            out.append(reverse[token])
    return "".join(out)


def main():
    msg = "hello world"
    hexed = xor_hex(msg, "secret")
    print(hexed)
    print(xor_unhex(hexed, "secret"))

    cipher = rail_encrypt(msg, 3)
    print(cipher)
    print(rail_decrypt(cipher, 3))

    morse = to_morse("sos help")
    print(morse)
    print(from_morse(morse))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
1b000f1e0a54040a111e01
```

### 预期输出（CPython 3.14.10）

```text
1b000f1e0a54040a111e01
hello world
horel ollwd
hello world
... --- ... / .... . .-.. .--.
sos help
```

### 修复方向

`"".join(chr(...) for i, b in enumerate(raw))` 等元组目标 genexpr 作为 join 实参时解析失败。修复 genexpr 元组目标；第 25 行还有嵌套 join。

---

## 079 迷宫求解（BFS + 路径回溯）

- 分类：**多重赋值别名 bug**
- MiniPy 异常：`TypeError: unhashable type: 'list'`
- 耗时：7059.62 ms

### 程序源码

```python
GRID = [
    "#########",
    "#S..#...#",
    "#.#.#.#.#",
    "#.#...#.#",
    "#.#####.#",
    "#.......#",
    "#####.#E#",
    "#########",
]


def find_symbols(grid):
    start = end = None
    for r, row in enumerate(grid):
        for c, ch in enumerate(row):
            if ch == "S":
                start = (r, c)
            elif ch == "E":
                end = (r, c)
    return start, end


def bfs(grid, start, end):
    rows, cols = len(grid), len(grid[0])
    dist = {start: 0}
    prev = {start: None}
    queue = [start]
    while queue:
        r, c = queue.pop(0)
        if (r, c) == end:
            break
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols:
                if grid[nr][nc] != "#" and (nr, nc) not in dist:
                    dist[(nr, nc)] = dist[(r, c)] + 1
                    prev[(nr, nc)] = (r, c)
                    queue.append((nr, nc))
    if end not in dist:
        return None, None
    path, node = [], end
    while node is not None:
        path.append(node)
        node = prev[node]
    return path[::-1], dist[end]


def draw(grid, path):
    cells = [list(row) for row in grid]
    for r, c in path:
        if cells[r][c] == ".":
            cells[r][c] = "*"
    return "\n".join("".join(row) for row in cells)


def bfs_all_distances(grid, start):
    rows, cols = len(grid), len(grid[0])
    dist = {start: 0}
    queue = [start]
    while queue:
        r, c = queue.pop(0)
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#":
                if (nr, nc) not in dist:
                    dist[(nr, nc)] = dist[(r, c)] + 1
                    queue.append((nr, nc))
    return dist


def main():
    start, end = find_symbols(GRID)
    path, steps = bfs(GRID, start, end)
    print("start", start, "end", end)
    print("steps:", steps, "path length:", len(path) if path else 0)
    print(draw(GRID, path))

    dist = bfs_all_distances(GRID, start)
    reachable = sorted(dist.items(), key=lambda kv: kv[1])
    print("closest cells:", reachable[:5])


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
start (1, 1) end (6, 7)
steps: 11 path length: 12
#########
#S..#...#
#*#.#.#.#
#*#...#.#
#*#####.#
#*******#
#####.#E#
#########
closest cells: [((1, 1), 0), ((2, 1), 1), ((1, 2), 1), ((3, 1), 2), ((1, 3), 2)]
```

### 修复方向

`path, node = [], end` 使 `node` 变成列表，字典查找时报 `unhashable type: 'list'`。修复多重赋值。

---

## 080 井字棋 Minimax AI

- 分类：**语法/解析限制**
- MiniPy 异常：`SyntaxError: parentheses`
- 耗时：2067.1 ms

### 程序源码

```python
LINES = [
    (0, 1, 2), (3, 4, 5), (6, 7, 8),
    (0, 3, 6), (1, 4, 7), (2, 5, 8),
    (0, 4, 8), (2, 4, 6),
]


def winner(board):
    for a, b, c in LINES:
        if board[a] != "." and board[a] == board[b] == board[c]:
            return board[a]
    if "." not in board:
        return "draw"
    return None


def available(board):
    return [i for i, v in enumerate(board) if v == "."]


def minimax(board, player, depth=0):
    result = winner(board)
    if result == "O":
        return 10 - depth, None
    if result == "X":
        return depth - 10, None
    if result == "draw":
        return 0, None
    best_score, best_move = None, None
    for move in available(board):
        board[move] = player
        score, _ = minimax(board, "X" if player == "O" else "O", depth + 1)
        board[move] = "."
        if best_score is None:
            best_score, best_move = score, move
        elif player == "O" and score > best_score:
            best_score, best_move = score, move
        elif player == "X" and score < best_score:
            best_score, best_move = score, move
    return best_score, best_move


def render(board):
    rows = []
    for r in range(3):
        rows.append(" ".join(board[3 * r:3 * r + 3]))
        if r < 2:
            rows.append("-" * 5)
    return "\n".join(rows)


def play(script):
    board = ["."] * 9
    log = []
    for move in script:
        if move is None or board[move] != ".":
            continue
        board[move] = "X"
        log.append(("human", move, winner(board)))
        if winner(board):
            break
        _, best = minimax(board, "O")
        board[best] = "O"
        log.append(("ai", best, winner(board)))
        if winner(board):
            break
    return board, log


def main():
    board, log = play([4, 0, 1, 7])
    for who, move, state in log:
        print("{:<6} -> cell {} result={}".format(who, move, state))
    print()
    print(render(board))
    print("final:", winner(board))

    _, best = minimax(["."] * 9, "O")
    print("opening best move for O:", best)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
human  -> cell 4 result=None
ai     -> cell 0 result=None
human  -> cell 1 result=None
ai     -> cell 7 result=None

O X .
-----
. X .
-----
. O .
final: None
opening best move for O: 0
```

### 修复方向

`minimax(["."] * 9, "O")` 在调用实参中使用列表乘法，报 `SyntaxError: parentheses`（探针 E3/L1 复现）。修复调用实参中 `[...] * n` 表达式的解析。

---

## 085 ASCII 表格渲染引擎

- 分类：**生成器/join**
- MiniPy 异常：`SyntaxError: for <name> in ...`
- 耗时：842.03 ms

### 程序源码

```python
def cell_widths(headers, rows, aligns):
    widths = [len(str(h)) for h in headers]
    for row in rows:
        for i, cell in enumerate(row):
            widths[i] = max(widths[i], len(str(cell)))
    return widths


def pad(text, width, align):
    text = str(text)
    if align == "right":
        return text.rjust(width)
    if align == "center":
        return text.center(width)
    return text.ljust(width)


def border(widths, char="-"):
    return "+" + "+".join(char * (w + 2) for w in widths) + "+"


def render_table(headers, rows, aligns=None):
    if aligns is None:
        aligns = ["left"] * len(headers)
    widths = cell_widths(headers, rows, aligns)
    lines = [border(widths)]
    lines.append("| " + " | ".join(pad(h, widths[i], "center")
                                    for i, h in enumerate(headers)) + " |")
    lines.append(border(widths, "="))
    for row in rows:
        lines.append("| " + " | ".join(pad(c, widths[i], aligns[i])
                                        for i, c in enumerate(row)) + " |")
    lines.append(border(widths))
    return "\n".join(lines)


def render_grid(rows, aligns=None):
    if not rows:
        return ""
    cols = max(len(r) for r in rows)
    padded = [list(r) + [""] * (cols - len(r)) for r in rows]
    return render_table(padded[0], padded[1:], aligns)


def main():
    print(render_table(
        ["Name", "City", "Score"],
        [["alice", "Beijing", 92],
         ["bob", "Shanghai", 78],
         ["cara", "Guangzhou", 100]],
        ["left", "left", "right"],
    ))
    print()
    print(render_grid([
        ["Item", "Qty", "Price"],
        ["Apples", 12, 3.5],
        ["Bread", 2, 6.0],
        ["Milk", 1, 8.25],
    ], ["left", "right", "right"]))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

（无输出）

### 预期输出（CPython 3.14.10）

```text
+-------+-----------+-------+
|  Name |    City   | Score |
+=======+===========+=======+
| alice | Beijing   |    92 |
| bob   | Shanghai  |    78 |
| cara  | Guangzhou |   100 |
+-------+-----------+-------+

+--------+-----+-------+
|  Item  | Qty | Price |
+========+=====+=======+
| Apples |  12 |   3.5 |
| Bread  |   2 |   6.0 |
| Milk   |   1 |  8.25 |
+--------+-----+-------+
```

### 修复方向

`join` 的生成器表达式使用元组目标，报 `SyntaxError: for <name> in ...`。修复 genexpr 元组目标解析。

---

## 086 点阵字体渲染

- 分类：**未完成（限额）**
- MiniPy 状态：未完成（超时/步数上限）
- 耗时：120035.02 ms

### 程序源码

```python
FONT = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
    ":": ["00000", "00100", "00100", "00000", "00100", "00100", "00000"],
    "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
    " ": ["00000"] * 7,
}


def render_text(text, scale=1, on="#", off=" "):
    rows = [""] * 7
    for ch in text:
        glyph = FONT.get(ch)
        if glyph is None:
            continue
        for r in range(7):
            line = "".join(on if bit == "1" else off for bit in glyph[r])
            line = "".join(c * scale for c in line)
            rows[r] += line + off * scale
    out = []
    for r in range(7):
        for _ in range(scale):
            out.append(rows[r])
    return "\n".join(out)


def render_centered(text, width, scale=1):
    block = render_text(text, scale)
    lines = []
    for line in block.splitlines():
        pad = max(0, (width - len(line)) // 2)
        lines.append(" " * pad + line)
    return "\n".join(lines)


def main():
    print(render_text("12:34", 1))
    print()
    print(render_text("2026", 1))
    print()
    print(render_centered("9-5", 40, 2))


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
  #    ###        #####    #  
 ##   #   #   #      #    ##  
  #       #   #     #    # #  
  #      #           #  #  #  
  #     #     #       # ##### 
  #    #      #   #   #    #  
 ###  #####        ###     #  

 ###   ###   ###    ##  
#   # #   # #   #  #    
    # #  ##     # #     
   #  # # #    #  ####  
  #   ##  #   #   #   # 
 #    #   #  #    #   # 
#####  ###  #####  ###  

```

### 预期输出（CPython 3.14.10）

```text
  #    ###        #####    #  
 ##   #   #   #      #    ##  
  #       #   #     #    # #  
  #      #           #  #  #  
  #     #     #       # ##### 
  #    #      #   #   #    #  
 ###  #####        ###     #  

 ###   ###   ###    ##  
#   # #   # #   #  #    
    # #  ##     # #     
   #  # # #    #  ####  
  #   ##  #   #   #   # 
 #    #   #  #    #   # 
#####  ###  #####  ###  

    ######                ##########  
    ######                ##########  
  ##      ##              ##          
  ##      ##              ##          
  ##      ##              ########    
  ##      ##              ########    
    ########  ##########          ##  
    ########  ##########          ##  
          ##                      ##  
          ##                      ##  
        ##                ##      ##  
        ##                ##      ##  
    ####                    ######    
    ####                    ######    
```

### 修复方向

120s / 100000 step 内未完成，但已产生的前缀输出与 CPython 完全一致。优化 `rows[r] += ...` 的重复字符串拼接与输出分块，或在长输出场景提高步数预算；修复后应可通过。

---

## 087 校验码与校验位

- 分类：**语法/解析限制**
- MiniPy 异常：`SyntaxError: expression`
- 耗时：3088.93 ms

### 程序源码

```python
def luhn_check_digit(payload):
    digits = [int(ch) for ch in str(payload)]
    total = 0
    for i, d in enumerate(reversed(digits)):
        if i % 2 == 0:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return (10 - total % 10) % 10


def luhn_valid(number):
    digits = [int(ch) for ch in str(number) if ch.isdigit()]
    total = 0
    for i, d in enumerate(reversed(digits)):
        if i % 2 == 1:
            d *= 2
            if d > 9:
                d -= 9
        total += d
    return total % 10 == 0


def isbn10_digit(first9):
    digits = [int(ch) for ch in str(first9) if ch.isdigit()]
    total = sum((10 - i) * d for i, d in enumerate(digits))
    check = (11 - total % 11) % 11
    return "X" if check == 10 else str(check)


def isbn10_valid(code):
    chars = [ch for ch in code if ch.isdigit() or ch in "Xx"]
    if len(chars) != 10:
        return False
    total = 0
    for i, ch in enumerate(chars):
        value = 10 if ch in "Xx" else int(ch)
        total += (10 - i) * value
    return total % 11 == 0


def isbn13_digit(first12):
    digits = [int(ch) for ch in str(first12) if ch.isdigit()]
    total = sum(d * (1 if i % 2 == 0 else 3) for i, d in enumerate(digits))
    return (10 - total % 10) % 10


def isbn13_valid(code):
    digits = [int(ch) for ch in str(code) if ch.isdigit()]
    if len(digits) != 13:
        return False
    total = sum(d * (1 if i % 2 == 0 else 3) for i, d in enumerate(digits))
    return total % 10 == 0


def ean8_digit(first7):
    digits = [int(ch) for ch in str(first7) if ch.isdigit()]
    total = sum(d * (3 if i % 2 == 0 else 1) for i, d in enumerate(digits))
    return (10 - total % 10) % 10


def main():
    print("luhn check digit:", luhn_check_digit("453914880343646"))
    print("card valid:", luhn_valid("4539148803436467"))
    print("card valid:", luhn_valid("4539148803436468"))
    print()
    print("isbn10 check:", isbn10_digit("030640615"))
    print("isbn10 valid:", isbn10_valid("0306406152"))
    print("isbn10 valid:", isbn10_valid("080442957X"))
    print()
    print("isbn13 check:", isbn13_digit("978030640615"))
    print("isbn13 valid:", isbn13_valid("9780306406157"))
    print()
    print("ean8 check:", ean8_digit("9638507"))
    print("ean8 valid:", ean8_valid := ean8_digit("9638507") == 4)


if __name__ == "__main__":
    main()
```

### 当前输出（MiniPy）

```text
luhn check digit: 7
card valid: True
card valid: False

isbn10 check: 2
isbn10 valid: True
isbn10 valid: True

isbn13 check: 7
isbn13 valid: True

ean8 check: 4
```

### 预期输出（CPython 3.14.10）

```text
luhn check digit: 7
card valid: True
card valid: False

isbn10 check: 2
isbn10 valid: True
isbn10 valid: True

isbn13 check: 7
isbn13 valid: True

ean8 check: 4
ean8 valid: True
```

### 修复方向

第 76 行使用海象运算符 `ean8_valid := ...`，MiniPy 不支持 `:=`（探针 S10 复现），报 `SyntaxError: expression`。实现赋值表达式或改写示例。
