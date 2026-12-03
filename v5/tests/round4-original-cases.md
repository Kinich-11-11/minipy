# Round 4: original DeepSeek regression programs

Verbatim original source, including time-bearing async programs. Run with `deepseek-next.cjs`.

### 005 · 示例 5：异步编程入门

```python
import asyncio
import time


async def fetch_data(name, delay):
    """模拟异步网络请求"""
    print(f"[{name}] 开始请求...")
    await asyncio.sleep(delay)  # 模拟网络延迟
    print(f"[{name}] 请求完成 (耗时 {delay}s)")
    return f"{name} 的数据"


async def main():
    start = time.time()
    
    # 并发执行三个任务
    results = await asyncio.gather(
        fetch_data("任务A", 2),
        fetch_data("任务B", 1),
        fetch_data("任务C", 3),
    )
    
    elapsed = time.time() - start
    print(f"\n所有任务完成，耗时 {elapsed:.2f}s")
    print("结果:", results)


if __name__ == "__main__":
    asyncio.run(main())
```

### 011 · 示例 5: Async Programming

```python
import asyncio
import time


async def fetch_data(name, delay):
    """Simulate an async network request"""
    print("[{}] start request...".format(name))
    await asyncio.sleep(delay)
    print("[{}] done ({}s)".format(name, delay))
    return "{} data".format(name)


async def main():
    start = time.time()

    results = await asyncio.gather(
        fetch_data("TaskA", 2),
        fetch_data("TaskB", 1),
        fetch_data("TaskC", 3),
    )

    elapsed = time.time() - start
    print("\nAll tasks done, elapsed: {:.2f}s".format(elapsed))
    print("Results:", results)


if __name__ == "__main__":
    asyncio.run(main())
```

### 020 · 示例 5: 异步并发演示

```python
import asyncio
import time


async def fetch_data(name, delay):
    """Simulate async network request"""
    print("[{}] start request...".format(name))
    await asyncio.sleep(delay)
    print("[{}] done ({}s)".format(name, delay))
    return "{} data".format(name)


async def main():
    start = time.time()
    results = await asyncio.gather(
        fetch_data("TaskA", 2),
        fetch_data("TaskB", 1),
        fetch_data("TaskC", 3),
    )
    elapsed = time.time() - start
    print("\nAll tasks done, elapsed: {:.2f}s".format(elapsed))
    print("Results:", results)


if __name__ == "__main__":
    asyncio.run(main())
```

### 070 · 示例 27: 手写 Brainfuck 解释器

```python
def brainfuck(code, input_data="", max_steps=100000):
    """Execute Brainfuck code. Returns output string."""
    # Precompute matching brackets
    jump = {}
    stack = []
    for i, ch in enumerate(code):
        if ch == "[":
            stack.append(i)
        elif ch == "]":
            if not stack:
                raise SyntaxError("Unmatched ]")
            start = stack.pop()
            jump[start] = i
            jump[i] = start
    if stack:
        raise SyntaxError("Unmatched [")

    tape = [0] * 30000
    ptr = 0
    ip = 0
    in_ptr = 0
    output = []
    steps = 0
    n = len(code)

    while ip < n and steps < max_steps:
        ch = code[ip]
        if ch == ">":
            ptr += 1
            if ptr >= len(tape):
                tape.append(0)
        elif ch == "<":
            ptr -= 1
            if ptr < 0:
                raise IndexError("Pointer below 0")
        elif ch == "+":
            tape[ptr] = (tape[ptr] + 1) % 256
        elif ch == "-":
            tape[ptr] = (tape[ptr] - 1) % 256
        elif ch == ".":
            output.append(chr(tape[ptr]))
        elif ch == ",":
            if in_ptr < len(input_data):
                tape[ptr] = ord(input_data[in_ptr])
                in_ptr += 1
            else:
                tape[ptr] = 0
        elif ch == "[":
            if tape[ptr] == 0:
                ip = jump[ip]
        elif ch == "]":
            if tape[ptr] != 0:
                ip = jump[ip]
        ip += 1
        steps += 1

    if steps >= max_steps:
        raise TimeoutError("Max steps exceeded")
    return "".join(output)


if __name__ == "__main__":
    # Hello World in Brainfuck
    hello = (
        "++++++++[>++++[>++>+++>+++>+<<<<-]>+>+>->>+[<]<-]>>.>---.+++++++..+++.>>.<-.<.+++.------.--------.>>+."
    )
    print("Hello World program:")
    print("  ", brainfuck(hello))

    # Echo test: program that adds 1 to input character
    adder = ",+."
    for ch in ["A", "a", "0"]:
        print("  input={!r} output={!r}".format(ch, brainfuck(adder, ch)))

    # Simple loop: count down from 5
    countdown = "+++++[>+<-]>."  # set cell0=5, move value to cell1, print
    # Actually let's just print cell value after manipulation
    # Use a simpler program: set cell=65 and print
    print_65 = "++++++++[>++++++++<-]>+."  # 8*8 + 1 = 65 = 'A'
    print("  print_65: {!r}".format(brainfuck(print_65)))
```

### 087 · 示例 44: 手写正则表达式引擎 (Thompson NFA 完整版)

```python
class State:
    def __init__(self):
        self.trans = {}   # char -> State
        self.epsilon = [] # list of States
        self.accept = False


def compile_pattern(pattern):
    """Compile a regex pattern into an NFA. Supports: . * + ? | () []"""
    # Simple recursive descent parser building NFA fragments
    # For simplicity, we handle: char, '.', '*', '+', '?', '|', '(' ')'
    pos = [0]

    def parse_expr():
        alternatives = [parse_concat()]
        while pos[0] < len(pattern) and pattern[pos[0]] == "|":
            pos[0] += 1
            alternatives.append(parse_concat())
        if len(alternatives) == 1:
            return alternatives[0]
        start = State()
        end = State()
        for frag in alternatives:
            s, e = frag
            start.epsilon.append(s)
            e.epsilon.append(end)
        return start, end

    def parse_concat():
        frags = []
        while pos[0] < len(pattern) and pattern[pos[0]] not in "|)":
            frags.append(parse_repeat())
        if not frags:
            s = State()
            return s, s
        start, end = frags[0]
        for s, e in frags[1:]:
            end.epsilon.append(s)
            end = e
        return start, end

    def parse_repeat():
        frag = parse_atom()
        while pos[0] < len(pattern) and pattern[pos[0]] in "*+?":
            op = pattern[pos[0]]
            pos[0] += 1
            s, e = frag
            new_start = State()
            new_end = State()
            new_start.epsilon.append(s)
            if op == "*":
                e.epsilon.append(new_start)
                new_start.epsilon.append(new_end)
            elif op == "+":
                e.epsilon.append(new_start)
            elif op == "?":
                new_start.epsilon.append(new_end)
            e.epsilon.append(new_end)
            frag = (new_start, new_end)
        return frag

    def parse_atom():
        ch = pattern[pos[0]]
        if ch == "(":
            pos[0] += 1
            frag = parse_expr()
            if pattern[pos[0]] != ")":
                raise SyntaxError("Missing )")
            pos[0] += 1
            return frag
        pos[0] += 1
        s = State()
        e = State()
        s.trans[ch] = e
        return s, e

    start, end = parse_expr()
    end.accept = True
    return start


def epsilon_closure(states):
    stack = list(states)
    seen = set(states)
    while stack:
        s = stack.pop()
        for e in s.epsilon:
            if e not in seen:
                seen.add(e)
                stack.append(e)
    return seen


def match_nfa(start, text):
    current = epsilon_closure([start])
    for ch in text:
        next_states = set()
        for state in current:
            if ch in state.trans:
                next_states.add(state.trans[ch])
            if "." in state.trans:
                next_states.add(state.trans["."])
        current = epsilon_closure(next_states)
        if not current:
            return False
    return any(s.accept for s in current)


def matches(pattern, text):
    start = compile_pattern(pattern)
    return match_nfa(start, text)


if __name__ == "__main__":
    tests = [
        ("a", "a", True),
        ("a", "b", False),
        ("ab", "ab", True),
        ("a*", "", True),
        ("a*", "aaa", True),
        ("a*", "b", False),
        ("a+", "", False),
        ("a+", "aaa", True),
        ("a?", "", True),
        ("a?", "a", True),
        ("a?", "aa", False),
        ("a.b", "axb", True),
        ("a.b", "ab", False),
        ("(ab)+", "ababab", True),
        ("(ab)+", "aba", False),
        ("a|b", "a", True),
        ("a|b", "b", True),
        ("a|b", "c", False),
        ("(a|b)*c", "aabbabc", True),
        ("(a|b)*c", "aabbab", False),
        ("a*b*c*", "aaabbbccc", True),
        ("a*b*c*", "aaabbbcccd", False),
    ]
    print("{:20s} {:15s} {:10s} {}".format("Pattern", "Text", "Expected", "Result"))
    print("-" * 60)
    for pattern, text, expected in tests:
        result = matches(pattern, text)
        status = "OK" if result == expected else "FAIL"
        print("{:20s} {:15s} {:10s} {}".format(
            pattern, repr(text), str(expected), status))
```

### 091 · 示例 3: 上下文管理器 (自定义 with)

```python
class Timer:
    """Context manager measuring block time without time module."""

    def __init__(self, label="block"):
        self.label = label
        self.ticks = 0

    def __enter__(self):
        self.ticks = 0
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        print("  [{}] used {} ticks".format(self.label, self.ticks))
        return False


class Suppress:
    """Silence specific exceptions."""

    def __init__(self, *exc_types):
        self.exc_types = exc_types

    def __enter__(self):
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type and issubclass(exc_type, self.exc_types):
            print("  suppressed: {}: {}".format(exc_type.__name__, exc_val))
            return True
        return False


class Transaction:
    """Rollback operations on exception, commit otherwise."""

    def __init__(self):
        self.ops = []
        self.state = {}

    def set(self, key, value):
        self.ops.append(("old", key, self.state.get(key)))
        self.state[key] = value

    def __enter__(self):
        self.ops = []
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        if exc_type:
            for _, key, old in reversed(self.ops):
                if old is None:
                    del self.state[key]
                else:
                    self.state[key] = old
            print("  rollback done, state =", self.state)
        else:
            print("  commit done, state =", self.state)
        return False


if __name__ == "__main__":
    print("=== Timer ===")
    with Timer("sum loop") as t:
        total = 0
        for i in range(100000):
            total += i
            t.ticks += 1
    print("  total =", total)

    print("\n=== Suppress ===")
    with Suppress(ZeroDivisionError, KeyError):
        x = 1 / 0
        print("  never printed")
    print("  program continues")

    print("\n=== Transaction (commit) ===")
    tx = Transaction()
    with tx:
        tx.set("a", 1)
        tx.set("b", 2)
    print("  final state:", tx.state)

    print("\n=== Transaction (rollback) ===")
    tx2 = Transaction()
    try:
        with tx2:
            tx2.set("x", 100)
            tx2.set("y", 200)
            raise RuntimeError("boom")
    except RuntimeError:
        pass
    print("  final state:", tx2.state)
```

### 092 · 示例 4: 描述符 (Descriptor) 与属性控制

```python
class Positive:
    """Descriptor enforcing positive numbers."""

    def __init__(self, name):
        self.name = name

    def __get__(self, instance, owner):
        if instance is None:
            return self
        return instance.__dict__.get(self.name, 0)

    def __set__(self, instance, value):
        if value <= 0:
            raise ValueError("{} must be > 0, got {}".format(self.name, value))
        instance.__dict__[self.name] = value


class Range:
    """Descriptor enforcing a numeric range."""

    def __init__(self, lo, hi):
        self.lo = lo
        self.hi = hi

    def __get__(self, instance, owner):
        if instance is None:
            return self
        return instance.__dict__.get("_range_val", self.lo)

    def __set__(self, instance, value):
        if not (self.lo <= value <= self.hi):
            raise ValueError("Value {} out of range [{}, {}]".format(
                value, self.lo, self.hi))
        instance.__dict__["_range_val"] = value


class Validated:
    """Descriptor that applies a validator function."""

    def __init__(self, validator, message="invalid"):
        self.validator = validator
        self.message = message

    def __set_name__(self, owner, name):
        self.name = "_" + name

    def __get__(self, instance, owner):
        if instance is None:
            return self
        return instance.__dict__.get(self.name)

    def __set__(self, instance, value):
        if not self.validator(value):
            raise ValueError("{}: {}".format(self.name[1:], self.message))
        instance.__dict__[self.name] = value


def is_email(s):
    if "@" not in s:
        return False
    local, domain = s.split("@", 1)
    return local and domain and "." in domain


class User:
    age = Positive("age")
    score = Range(0, 100)
    email = Validated(is_email, "must contain @ and a dot in domain")

    def __init__(self, name, age, score, email):
        self.name = name
        self.age = age
        self.score = score
        self.email = email

    def __repr__(self):
        return "User({!r}, age={}, score={}, email={!r})".format(
            self.name, self.age, self.score, self.email)


if __name__ == "__main__":
    u = User("Alice", 30, 85, "alice@example.com")
    print(u)

    for attr, value in [("age", -5), ("score", 120), ("email", "bad")]:
        try:
            setattr(u, attr, value)
        except ValueError as e:
            print("  error setting {}={}: {}".format(attr, value, e))

    print("After failed attempts:")
    print(u)
```

### 093 · 示例 5: 手写 dataclass 风格 (元类)

```python
def field(default=None, validator=None):
    return {"default": default, "validator": validator}


class DataClassMeta(type):
    """Metaclass that auto-generates __init__ and __repr__."""

    def __new__(mcs, name, bases, namespace):
        # Collect declared fields in order
        fields = []
        for key, value in namespace.items():
            if isinstance(value, dict) and "default" in value:
                fields.append((key, value))

        # Generate __init__
        def __init__(self, *args, **kwargs):
            for i, (fname, spec) in enumerate(fields):
                if i < len(args):
                    value = args[i]
                elif fname in kwargs:
                    value = kwargs[fname]
                else:
                    value = spec["default"]
                if spec["validator"] is not None and value is not None:
                    if not spec["validator"](value):
                        raise ValueError("field '{}' failed validation".format(fname))
                setattr(self, fname, value)

        # Generate __repr__
        def __repr__(self):
            parts = []
            for fname, _ in fields:
                parts.append("{}={!r}".format(fname, getattr(self, fname)))
            return "{}({})".format(name, ", ".join(parts))

        namespace["__init__"] = __init__
        namespace["__repr__"] = __repr__
        namespace["_fields"] = [f for f, _ in fields]

        return super().__new__(mcs, name, bases, namespace)


class Point(metaclass=DataClassMeta):
    x = field(default=0, validator=lambda v: isinstance(v, (int, float)))
    y = field(default=0, validator=lambda v: isinstance(v, (int, float)))


class Person(metaclass=DataClassMeta):
    name = field(default="unknown",
                 validator=lambda v: isinstance(v, str) and len(v) > 0)
    age = field(default=0, validator=lambda v: 0 <= v <= 150)
    email = field(default=None)


if __name__ == "__main__":
    p = Point(3, 4)
    print(p)
    p2 = Point()
    print(p2)
    print("Fields of Point:", Point._fields)

    alice = Person("Alice", 30, "alice@example.com")
    print(alice)
    print("Fields of Person:", Person._fields)

    try:
        Person("", 30)  # invalid name
    except ValueError as e:
        print("Error:", e)

    try:
        Person("Bob", 200)  # invalid age
    except ValueError as e:
        print("Error:", e)
```

### 102 · 示例 14: 手写简单的 AOP (方法拦截) 元类

```python
class Logged(type):
    """Metaclass that logs method calls."""

    def __new__(mcs, name, bases, namespace):
        for key, value in list(namespace.items()):
            if callable(value) and not key.startswith("_"):
                namespace[key] = mcs._wrap(value, name, key)
        return super().__new__(mcs, name, bases, namespace)

    @staticmethod
    def _wrap(func, cls_name, method_name):
        def wrapper(self, *args, **kwargs):
            print("    >> {}.{} called with args={} kwargs={}".format(
                cls_name, method_name, args, kwargs))
            result = func(self, *args, **kwargs)
            print("    << {}.{} returned {!r}".format(
                cls_name, method_name, result))
            return result
        return wrapper


class Cache(type):
    """Metaclass that memoizes method results per-instance."""

    def __new__(mcs, name, bases, namespace):
        for key, value in list(namespace.items()):
            if callable(value) and key.startswith("get_"):
                namespace[key] = mcs._memoize(value)
        return super().__new__(mcs, name, bases, namespace)

    @staticmethod
    def _memoize(func):
        def wrapper(self, *args):
            cache = self.__dict__.setdefault("_cache", {})
            cache_key = (func.__name__,) + args
            if cache_key not in cache:
                cache[cache_key] = func(self, *args)
            else:
                print("    [cache hit] {}{}".format(func.__name__, args))
            return cache[cache_key]
        return wrapper


class MathService(metaclass=Logged):
    def add(self, a, b):
        return a + b

    def multiply(self, a, b):
        return a * b


class UserService(metaclass=Cache):
    def __init__(self):
        self.call_count = 0

    def get_user(self, uid):
        self.call_count += 1
        return {"id": uid, "name": "User{}".format(uid)}

    def get_profile(self, uid):
        self.call_count += 1
        return "profile-of-{}".format(uid)


if __name__ == "__main__":
    print("=== Logged metaclass ===")
    svc = MathService()
    result = svc.add(3, 4)
    print("  result:", result)
    result = svc.multiply(5, 6)
    print("  result:", result)

    print("\n=== Cache metaclass ===")
    us = UserService()
    print("  get_user(1):", us.get_user(1))
    print("  get_user(1):", us.get_user(1))  # cached
    print("  get_user(2):", us.get_user(2))
    print("  get_profile(1):", us.get_profile(1))
    print("  get_profile(1):", us.get_profile(1))  # cached
    print("  Underlying calls:", us.call_count)
```

### 103 · 示例 15: 手写简单的 ORM (对象-关系映射) 模拟

```python
class Field:
    def __init__(self, name, type_=str, default=None):
        self.name = name
        self.type = type_
        self.default = default

    def __set_name__(self, owner, name):
        self.attr = name

    def __get__(self, instance, owner):
        if instance is None:
            return self
        return instance.__dict__.get(self.attr, self.default)

    def __set__(self, instance, value):
        if value is not None and not isinstance(value, self.type):
            raise TypeError("{} must be {}".format(self.attr, self.type.__name__))
        instance.__dict__[self.attr] = value


class ModelMeta(type):
    """Metaclass that collects Field descriptors."""

    def __new__(mcs, name, bases, namespace):
        fields = []
        for key, value in namespace.items():
            if isinstance(value, Field):
                fields.append(key)
        cls = super().__new__(mcs, name, bases, namespace)
        cls._fields = fields
        return cls


class Model(metaclass=ModelMeta):
    id = Field("id", int, default=None)

    def __init__(self, **kwargs):
        for f in self._fields:
            setattr(self, f, kwargs.get(f, getattr(self.__class__, f).default))

    def to_dict(self):
        return {f: getattr(self, f) for f in self._fields}

    def save(self):
        db = self._get_db()
        if self.id is None:
            self.id = db.next_id(self.__class__.__name__)
            db.insert(self.__class__.__name__, self)
            print("  INSERT {} -> id={}".format(self.__class__.__name__, self.id))
        else:
            db.update(self.__class__.__name__, self)
            print("  UPDATE {} id={}".format(self.__class__.__name__, self.id))

    @classmethod
    def _get_db(cls):
        if not hasattr(cls, "_db_instance"):
            cls._db_instance = InMemoryDB()
        return cls._db_instance


class InMemoryDB:
    def __init__(self):
        self.tables = {}
        self.counters = {}

    def next_id(self, table):
        self.counters[table] = self.counters.get(table, 0) + 1
        return self.counters[table]

    def insert(self, table, obj):
        self.tables.setdefault(table, {})[obj.id] = obj.to_dict()

    def update(self, table, obj):
        self.tables.setdefault(table, {})[obj.id] = obj.to_dict()

    def select(self, table, **conditions):
        rows = list(self.tables.get(table, {}).values())
        for k, v in conditions.items():
            rows = [r for r in rows if r.get(k) == v]
        return rows

    def all(self, table):
        return list(self.tables.get(table, {}).values())


class User(Model):
    name = Field("name", str, default="")
    age = Field("age", int, default=0)
    email = Field("email", str, default="")

    def __repr__(self):
        return "User(id={}, name={!r}, age={})".format(
            self.id, self.name, self.age)


class Post(Model):
    title = Field("title", str, default="")
    body = Field("body", str, default="")
    author_id = Field("author_id", int, default=None)


if __name__ == "__main__":
    # Create users
    alice = User(name="Alice", age=30, email="alice@x.com")
    bob = User(name="Bob", age=25, email="bob@x.com")
    alice.save()
    bob.save()

    # Update
    alice.age = 31
    alice.save()

    # Create posts
    p1 = Post(title="Hello", body="First post", author_id=alice.id)
    p1.save()
    p2 = Post(title="World", body="Second post", author_id=alice.id)
    p2.save()

    # Query
    print("\nAll users:")
    for u in User._get_db().all("User"):
        print("  ", u)

    print("\nPosts by author_id=1:")
    for p in User._get_db().select("Post", author_id=1):
        print("  ", p)

    # Type check
    print("\nType checking:")
    try:
        alice.age = "thirty"
    except TypeError as e:
        print("  Error:", e)
```

