# MiniPy round 7 · 原始报告本轮新增通过程序

### R1-17：手写排序比较器 (cmp_to_key 风格)

**原始测试程序**

```python
class CmpKey:
    """Wrap an object with a comparator function, mimicking functools.cmp_to_key."""

    def __init__(self, obj, cmp):
        self.obj = obj
        self.cmp = cmp

    def __lt__(self, other):
        return self.cmp(self.obj, other.obj) < 0

    def __gt__(self, other):
        return self.cmp(self.obj, other.obj) > 0

    def __eq__(self, other):
        return self.cmp(self.obj, other.obj) == 0

    def __le__(self, other):
        return self.cmp(self.obj, other.obj) <= 0

    def __ge__(self, other):
        return self.cmp(self.obj, other.obj) >= 0


def cmp_to_key(cmp):
    """Return a key function usable in sorted()."""
    def key(obj):
        return CmpKey(obj, cmp)
    return key


def multi_key_sort(items, keys):
    """Sort by multiple keys with per-key direction.
    keys: list of (key_fn, reverse_bool)."""
    def comparator(a, b):
        for key_fn, reverse in keys:
            ka = key_fn(a)
            kb = key_fn(b)
            if ka < kb:
                return 1 if reverse else -1
            if ka > kb:
                return -1 if reverse else 1
        return 0
    return sorted(items, key=cmp_to_key(comparator))


def natural_sort_key(s):
    """Sort strings with numbers naturally (file1, file2, ..., file10)."""
    parts = []
    num = ""
    for ch in s:
        if ch.isdigit():
            num += ch
        else:
            if num:
                parts.append((1, int(num), ""))
                num = ""
            parts.append((0, 0, ch))
    if num:
        parts.append((1, int(num), ""))
    return parts


if __name__ == "__main__":
    students = [
        {"name": "Alice", "grade": "A", "score": 92},
        {"name": "Bob", "grade": "B", "score": 85},
        {"name": "Carol", "grade": "A", "score": 88},
        {"name": "Dave", "grade": "B", "score": 92},
        {"name": "Eve", "grade": "A", "score": 92},
    ]

    print("=== Multi-key sort: grade asc, score desc, name asc ===")
    result = multi_key_sort(students, [
        (lambda s: s["grade"], False),
        (lambda s: s["score"], True),
        (lambda s: s["name"], False),
    ])
    for s in result:
        print("  ", s)

    print("\n=== Natural sort ===")
    files = ["file1.txt", "file10.txt", "file2.txt", "file20.txt",
             "img1.png", "img10.png", "img2.png"]
    for f in sorted(files, key=natural_sort_key):
        print("  ", f)
```

### R1-22：手写简单的正则替换 (模板引擎)

**原始测试程序**

```python
def render_template(template, context):
    """Render a template with {{var}} and {% for x in items %}...{% endfor %}."""

    def find_block(template):
        """Find the innermost for-block. Returns (start, end, var, source, body)."""
        for_marker = "{% for "
        endfor_marker = "{% endfor %}"
        # Find innermost for: last {% for ... %} without a matching endfor after it
        positions = []
        i = 0
        while True:
            idx = template.find(for_marker, i)
            if idx == -1:
                break
            end_idx = template.find("%}", idx)
            positions.append((idx, end_idx + 2))
            i = end_idx + 2

        # Find innermost by checking if body contains another for
        for start, header_end in reversed(positions):
            # Find corresponding endfor (no nested for inside)
            header = template[start:header_end]
            # Parse "for var in source"
            inner = header[len(for_marker):-2].strip()
            parts = inner.split(" in ")
            if len(parts) != 2:
                continue
            var = parts[0].strip()
            source = parts[1].strip()
            # Find the endfor that matches this for
            depth = 1
            j = header_end
            while depth > 0:
                next_for = template.find(for_marker, j)
                next_end = template.find(endfor_marker, j)
                if next_end == -1:
                    return None
                if next_for != -1 and next_for < next_end:
                    depth += 1
                    j = next_for + len(for_marker)
                else:
                    depth -= 1
                    if depth == 0:
                        return (start, next_end + len(endfor_marker),
                                var, source, template[header_end:next_end])
                    j = next_end + len(endfor_marker)
        return None

    def substitute_vars(template, context):
        result = []
        i = 0
        while i < len(template):
            start = template.find("{{", i)
            if start == -1:
                result.append(template[i:])
                break
            result.append(template[i:start])
            end = template.find("}}", start)
            if end == -1:
                result.append(template[start:])
                break
            var_name = template[start + 2:end].strip()
            result.append(str(context.get(var_name, "")))
            i = end + 2
        return "".join(result)

    # Process for-loops iteratively (innermost first)
    while True:
        block = find_block(template)
        if block is None:
            break
        start, end, var, source, body = block
        items = context.get(source, [])
        new_body = ""
        for item in items:
            # Local context with loop variable
            sub_context = dict(context)
            if isinstance(item, dict):
                sub_context[var] = item.get(var, "")
                for k, v in item.items():
                    sub_context[k] = v
            else:
                sub_context[var] = item
            new_body += substitute_vars(body, sub_context)
        template = template[:start] + new_body + template[end:]

    # Substitute remaining vars
    return substitute_vars(template, context)


if __name__ == "__main__":
    tpl = """Hello {{name}}!

You have {{count}} new messages.

Messages:
{% for msg in messages %}
  - [{{sender}}] {{text}}
{% endfor %}

Regards,
{{sender}}
"""

    context = {
        "name": "Alice",
        "count": 3,
        "sender": "System",
        "messages": [
            {"sender": "Bob", "text": "See you tomorrow"},
            {"sender": "Carol", "text": "Lunch at 12?"},
            {"sender": "Dave", "text": "Great job on the demo"},
        ],
    }

    print("=== Template ===")
    print(tpl)
    print("=== Rendered ===")
    print(render_template(tpl, context))
```

### R1-23：手写链式验证 + 结果封装 (Result/Either 模式)

**原始测试程序**

```python
class Result:
    """A Result type: either Ok(value) or Err(error)."""

    def __init__(self, ok, value=None, error=None):
        self.is_ok = ok
        self.value = value
        self.error = error

    @classmethod
    def ok(cls, value):
        return cls(True, value=value)

    @classmethod
    def err(cls, error):
        return cls(False, error=error)

    def map(self, fn):
        if not self.is_ok:
            return self
        return Result.ok(fn(self.value))

    def flat_map(self, fn):
        if not self.is_ok:
            return self
        return fn(self.value)

    def filter(self, pred, error_msg):
        if not self.is_ok:
            return self
        if pred(self.value):
            return self
        return Result.err(error_msg)

    def unwrap(self):
        if not self.is_ok:
            raise ValueError("Called unwrap on Err: {}".format(self.error))
        return self.value

    def unwrap_or(self, default):
        return self.value if self.is_ok else default

    def __repr__(self):
        if self.is_ok:
            return "Ok({!r})".format(self.value)
        return "Err({!r})".format(self.error)


def parse_int(s):
    try:
        return Result.ok(int(s))
    except (ValueError, TypeError):
        return Result.err("not an integer: {!r}".format(s))


def positive(n):
    if n > 0:
        return Result.ok(n)
    return Result.err("must be positive, got {}".format(n))


def in_range(lo, hi):
    def check(n):
        if lo <= n <= hi:
            return Result.ok(n)
        return Result.err("must be in [{}, {}], got {}".format(lo, hi, n))
    return check


def validate_form(data):
    """Chain validations with flat_map."""
    def validate_field(key, validators):
        value = data.get(key)
        if value is None:
            return Result.err("missing field: {}".format(key))
        result = Result.ok(value)
        for v in validators:
            result = result.flat_map(v)
        return result

    results = {}
    results["age"] = validate_field("age", [parse_int, positive, in_range(1, 120)])
    results["score"] = validate_field("score", [parse_int, in_range(0, 100)])
    return results


if __name__ == "__main__":
    print("=== Chain demo ===")
    result = (parse_int("42")
              .flat_map(positive)
              .flat_map(in_range(1, 100))
              .map(lambda n: n * 2))
    print("  42 ->", result)

    result = (parse_int("-5")
              .flat_map(positive))
    print("  -5 ->", result)

    result = (parse_int("abc")
              .flat_map(positive))
    print("  abc ->", result)

    print("\n=== Form validation ===")
    forms = [
        {"age": "30", "score": "85"},
        {"age": "-5", "score": "85"},
        {"age": "200", "score": "85"},
        {"age": "30", "score": "200"},
        {"age": "30"},
        {"age": "abc", "score": "85"},
    ]

    for form in forms:
        print("  Form:", form)
        results = validate_form(form)
        for field, r in results.items():
            status = "OK" if r.is_ok else "ERR"
            print("    {}: {} -> {}".format(field, status,
                                            r.value if r.is_ok else r.error))
```

### R2-30：简易购物车 (折扣规则引擎)

**原始测试程序**

```python
class Discount:
    """Base discount: applies to cart subtotal."""

    def __init__(self, name):
        self.name = name
        self.description = ""

    def applies(self, cart):
        return True

    def amount(self, cart):
        return 0.0

    def __repr__(self):
        return "{} ({}): ${:.2f}".format(
            self.name, self.description, self.amount_placeholder())


class PercentOff(Discount):
    def __init__(self, name, percent, min_subtotal=0.0):
        super().__init__(name)
        self.percent = percent
        self.min_subtotal = min_subtotal
        self.description = "{}% off orders over ${}".format(
            percent, min_subtotal)

    def applies(self, cart):
        return cart.subtotal() >= self.min_subtotal

    def amount(self, cart):
        return cart.subtotal() * (self.percent / 100.0)


class BuyXGetYFree(Discount):
    def __init__(self, sku, buy, free):
        super().__init__("Buy {} get {} free".format(buy, free))
        self.sku = sku
        self.buy = buy
        self.free = free
        self.description = "on SKU {}".format(sku)

    def applies(self, cart):
        qty = cart.quantity_of(self.sku)
        return qty >= self.buy + self.free

    def amount(self, cart):
        qty = cart.quantity_of(self.sku)
        unit_price = cart.unit_price(self.sku)
        free_sets = qty // (self.buy + self.free)
        return free_sets * self.free * unit_price


class CouponDiscount(Discount):
    def __init__(self, code, amount, min_subtotal=0.0):
        super().__init__("Coupon {}".format(code))
        self.code = code
        self._amount = amount
        self.min_subtotal = min_subtotal
        self.description = "${} off with code {}".format(amount, code)

    def applies(self, cart):
        return cart.coupon == self.code and cart.subtotal() >= self.min_subtotal

    def amount(self, cart):
        return min(self._amount, cart.subtotal())


class Cart:
    def __init__(self):
        self.items = {}  # sku -> (name, unit_price, qty)
        self.coupon = None

    def add(self, sku, name, unit_price, qty=1):
        if sku in self.items:
            _, p, q = self.items[sku]
            self.items[sku] = (name, p, q + qty)
        else:
            self.items[sku] = (name, unit_price, qty)

    def quantity_of(self, sku):
        return self.items.get(sku, (None, None, 0))[2]

    def unit_price(self, sku):
        return self.items.get(sku, (None, 0, None))[1]

    def subtotal(self):
        return sum(p * q for _, p, q in self.items.values())

    def apply_discounts(self, discounts):
        results = []
        total_discount = 0.0
        for d in discounts:
            if d.applies(self):
                amt = d.amount(self)
                results.append((d.name, amt))
                total_discount += amt
        # Cap discount at subtotal
        total_discount = min(total_discount, self.subtotal())
        return results, total_discount

    def print_receipt(self, discounts):
        print("=== Receipt ===")
        for sku, (name, p, q) in self.items.items():
            print("  {:<10} {:>3} x ${:>6.2f} = ${:>7.2f}".format(
                name, q, p, p * q))
        subtotal = self.subtotal()
        print("  {:<10} {:>3}   {:>7}   ${:>7.2f}".format(
            "SUBTOTAL", "", "", subtotal))
        print()

        results, total = self.apply_discounts(discounts)
        for name, amt in results:
            print("  {:<40} -${:>6.2f}".format(name, amt))
        print("  {:<40}  ${:>6.2f}".format(
            "TOTAL DISCOUNT", total))
        print("  {:<40}  ${:>6.2f}".format(
            "GRAND TOTAL", subtotal - total))


if __name__ == "__main__":
    cart = Cart()
    cart.add("A001", "Laptop", 999.99, 1)
    cart.add("B002", "Mouse", 29.99, 3)
    cart.add("C003", "Keyboard", 79.99, 2)
    cart.coupon = "SAVE20"

    discounts = [
        PercentOff("10% off over $500", 10, min_subtotal=500),
        BuyXGetYFree("B002", buy=2, free=1),
        CouponDiscount("SAVE20", 20),
    ]
    cart.print_receipt(discounts)
```

### R2-32：简易聊天消息队列 (发布订阅 + 消息过滤)

**原始测试程序**

```python
class Message:
    __slots__ = ("topic", "payload", "sender", "seq")

    def __init__(self, topic, payload, sender, seq):
        self.topic = topic
        self.payload = payload
        self.sender = sender
        self.seq = seq

    def __repr__(self):
        return "Msg({}, {!r}, from={}, seq={})".format(
            self.topic, self.payload, self.sender, self.seq)


class Broker:
    """Pub/sub message broker with filters and history."""

    def __init__(self):
        self.subscriptions = []  # list of (id, topic_filter, callback)
        self.history = []
        self.sequence = 0
        self._sub_id = 0

    def subscribe(self, topic_filter, callback):
        self._sub_id += 1
        sid = self._sub_id
        self.subscriptions.append((sid, topic_filter, callback))
        return sid

    def unsubscribe(self, sid):
        self.subscriptions = [s for s in self.subscriptions if s[0] != sid]

    def _matches(self, topic_filter, topic):
        if topic_filter == "*":
            return True
        if topic_filter.endswith(".*"):
            prefix = topic_filter[:-2]
            return topic.startswith(prefix + ".")
        return topic_filter == topic

    def publish(self, topic, payload, sender="anon"):
        self.sequence += 1
        msg = Message(topic, payload, sender, self.sequence)
        self.history.append(msg)
        for sid, tf, cb in self.subscriptions:
            if self._matches(tf, topic):
                cb(msg)
        return msg

    def replay(self, topic_filter, since_seq=0):
        return [m for m in self.history
                if m.seq > since_seq and self._matches(topic_filter, m.topic)]


class Consumer:
    """Consumer that subscribes and processes messages."""

    def __init__(self, name, broker):
        self.name = name
        self.broker = broker
        self.received = []
        self.sid = None

    def start(self, topic_filter):
        def handler(msg):
            self.received.append(msg)
            print("    [{}] received: {}".format(self.name, msg))
        self.sid = self.broker.subscribe(topic_filter, handler)
        print("  [{}] subscribed to {!r}".format(self.name, topic_filter))

    def stop(self):
        self.broker.unsubscribe(self.sid)

    def count(self):
        return len(self.received)


class Producer:
    def __init__(self, name, broker):
        self.name = name
        self.broker = broker

    def send(self, topic, payload):
        print("  [{}] publishing to {!r}: {!r}".format(
            self.name, topic, payload))
        return self.broker.publish(topic, payload, self.name)


if __name__ == "__main__":
    broker = Broker()

    print("=== Setup consumers ===")
    c1 = Consumer("audit-log", broker)
    c1.start("*")

    c2 = Consumer("user-service", broker)
    c2.start("user.*")

    c3 = Consumer("order-service", broker)
    c3.start("order.*")

    print("\n=== Publish events ===")
    p = Producer("api-server", broker)
    p.send("user.login", {"user_id": 1, "ip": "1.2.3.4"})
    p.send("order.created", {"order_id": 100, "total": 99.99})
    p.send("user.logout", {"user_id": 1})
    p.send("system.heartbeat", {"ok": True})
    p.send("order.paid", {"order_id": 100, "method": "card"})

    print("\n=== Consumer stats ===")
    for c in [c1, c2, c3]:
        print("  {}: {} messages".format(c.name, c.count()))

    print("\n=== Replay all after seq=3 ===")
    for msg in broker.replay("*", since_seq=3):
        print("  ", msg)

    print("\n=== Unsubscribe order-service, publish again ===")
    c3.stop()
    p.send("order.shipped", {"order_id": 100})
    print("  order-service now has:", c3.count(), "messages (was 2)")
```

### R4-02：简易 LRU 缓存 (装饰器 + 闭包)

**原始测试程序**

```python
def lru_cache(max_size=3):
    """手写 LRU 缓存装饰器，用闭包保存状态。"""
    def decorator(func):
        cache = {}
        order = []  # 记录访问顺序，末尾为最近使用

        def wrapper(*args):
            if args in cache:
                # 命中：移到末尾
                order.remove(args)
                order.append(args)
                print("  [cache HIT] {}{}".format(func.__name__, args))
                return cache[args]

            # 未命中：计算并存入
            print("  [cache MISS] {}{}".format(func.__name__, args))
            result = func(*args)
            cache[args] = result
            order.append(args)
            if len(cache) > max_size:
                evicted = order.pop(0)
                del cache[evicted]
                print("  [cache EVICT] {}{}".format(func.__name__, evicted))
            return result

        wrapper.cache = cache
        return wrapper
    return decorator


@lru_cache(max_size=3)
def square(n):
    """耗时操作（模拟）。"""
    return n * n


if __name__ == "__main__":
    print("=== Calling square with LRU cache ===")
    for n in [2, 3, 4, 2, 5, 3, 6]:
        result = square(n)
        print("  square({}) = {}".format(n, result))

    print("\n=== Cache contents ===")
    for key, val in square.cache.items():
        print("  {} -> {}".format(key[0], val))
```

### R4-04：简易事件调度器 (堆 + 闭包)

**原始测试程序**

```python
class EventScheduler:
    """基于最小堆的事件调度器（手写堆）。"""

    def __init__(self):
        self.heap = []

    def _push(self, item):
        self.heap.append(item)
        i = len(self.heap) - 1
        while i > 0:
            parent = (i - 1) // 2
            if self.heap[parent][0] > self.heap[i][0]:
                self.heap[parent], self.heap[i] = self.heap[i], self.heap[parent]
                i = parent
            else:
                break

    def _pop(self):
        top = self.heap[0]
        last = self.heap.pop()
        if self.heap:
            self.heap[0] = last
            i = 0
            n = len(self.heap)
            while True:
                left, right, smallest = 2 * i + 1, 2 * i + 2, i
                if left < n and self.heap[left][0] < self.heap[smallest][0]:
                    smallest = left
                if right < n and self.heap[right][0] < self.heap[smallest][0]:
                    smallest = right
                if smallest == i:
                    break
                self.heap[i], self.heap[smallest] = self.heap[smallest], self.heap[i]
                i = smallest
        return top

    def schedule(self, delay, name, action):
        self._push((delay, name, action))

    def run(self):
        current_time = 0
        print("=== Running events ===")
        while self.heap:
            delay, name, action = self._pop()
            current_time += delay
            print("  [t={}] {}".format(current_time, name))
            action(current_time)


if __name__ == "__main__":
    sched = EventScheduler()

    sched.schedule(3, "open gate", lambda t: print("      gate opens at t={}".format(t)))
    sched.schedule(1, "start engine", lambda t: print("      engine starts at t={}".format(t)))
    sched.schedule(2, "check oil", lambda t: print("      oil checked at t={}".format(t)))
    sched.schedule(5, "depart", lambda t: print("      departing at t={}".format(t)))
    sched.schedule(1, "fasten seatbelt", lambda t: print("      seatbelt at t={}".format(t)))

    sched.run()
```

### R4-09：简易图遍历 (类 + 生成器)

**原始测试程序**

```python
class Graph:
    def __init__(self):
        self.adj = {}

    def add_edge(self, u, v):
        self.adj.setdefault(u, []).append(v)
        self.adj.setdefault(v, []).append(u)
        return self

    def neighbors(self, node):
        return self.adj.get(node, [])

    def dfs(self, start):
        """深度优先搜索，用生成器逐步产出。"""
        visited = set()
        stack = [start]
        while stack:
            node = stack.pop()
            if node in visited:
                continue
            visited.add(node)
            yield node
            for nb in reversed(self.neighbors(node)):
                if nb not in visited:
                    stack.append(nb)

    def bfs(self, start):
        """广度优先搜索，生成器产出 (节点, 距离)。"""
        visited = {start}
        queue = [(start, 0)]
        head = 0
        while head < len(queue):
            node, dist = queue[head]
            head += 1
            yield node, dist
            for nb in self.neighbors(node):
                if nb not in visited:
                    visited.add(nb)
                    queue.append((nb, dist + 1))

    def __len__(self):
        return len(self.adj)


if __name__ == "__main__":
    g = (Graph()
         .add_edge("A", "B")
         .add_edge("A", "C")
         .add_edge("B", "D")
         .add_edge("B", "E")
         .add_edge("C", "F")
         .add_edge("E", "F"))

    print("=== DFS from A ===")
    print("  ", list(g.dfs("A")))

    print("\n=== BFS from A (node, distance) ===")
    for node, dist in g.bfs("A"):
        print("  {}: distance {}".format(node, dist))

    print("\n=== BFS from D ===")
    for node, dist in g.bfs("D"):
        print("  {}: distance {}".format(node, dist))

    print("\n=== Graph has {} nodes ===".format(len(g)))
```

### R5-12：简易数据校验器 (装饰器链 + 闭包)

**原始测试程序**

```python
def validate(*rules):
    """装饰器：对函数的第一个参数应用校验规则。"""
    def decorator(fn):
        def wrapper(*args, **kwargs):
            value = args[0] if args else kwargs.get("value")
            for rule in rules:
                ok, msg = rule(value)
                if not ok:
                    print("  [validation failed] {}: {}".format(fn.__name__, msg))
                    return None
            return fn(*args, **kwargs)
        return wrapper
    return decorator


def not_empty(v):
    return (bool(v), "must not be empty")


def min_len(n):
    def rule(v):
        return (len(v) >= n, "must be at least {} chars".format(n))
    return rule


def max_len(n):
    def rule(v):
        return (len(v) <= n, "must be at most {} chars".format(n))
    return rule


def matches(predicate, message):
    def rule(v):
        return (predicate(v), message)
    return rule


@validate(not_empty, min_len(3), max_len(10),
          matches(lambda s: s.isalnum(), "must be alphanumeric"))
def create_username(value):
    print("  created username: {!r}".format(value))
    return value


@validate(not_empty, matches(lambda s: "@" in s, "must contain @"))
def create_email(value):
    print("  created email: {!r}".format(value))
    return value


if __name__ == "__main__":
    print("=== Username validation ===")
    for name in ["alice", "ab", "", "alice_smith", "user123", "waytoolongname99"]:
        print("Testing {!r}:".format(name))
        create_username(name)

    print("\n=== Email validation ===")
    for email in ["a@b.com", "bad-email", "", "x@y"]:
        print("Testing {!r}:".format(email))
        create_email(email)
```

### R5-14：简易事件总线 (观察者 + 闭包)

**原始测试程序**

```python
class EventBus:
    def __init__(self):
        self.handlers = {}
        self.wildcards = []

    def on(self, event, handler):
        self.handlers.setdefault(event, []).append(handler)
        return self

    def on_any(self, handler):
        self.wildcards.append(handler)
        return self

    def emit(self, event, **data):
        print("  emit: {} {}".format(event, data))
        for h in self.handlers.get(event, []):
            h(event, data)
        for h in self.wildcards:
            h(event, data)

    def off(self, event, handler):
        if event in self.handlers:
            self.handlers[event] = [h for h in self.handlers[event]
                                    if h != handler]
        return self


def make_logger(prefix):
    """闭包工厂：返回带前缀的日志处理器。"""
    def handler(event, data):
        print("    [{}] {} -> {}".format(prefix, event, data))
    return handler


def make_counter():
    """闭包：统计事件数量。"""
    count = {"n": 0}

    def handler(event, data):
        count["n"] += 1
    handler.get_count = lambda: count["n"]
    return handler


if __name__ == "__main__":
    bus = EventBus()

    logger_a = make_logger("A")
    logger_b = make_logger("B")
    counter = make_counter()

    bus.on("user.login", logger_a)
    bus.on("user.login", logger_b)
    bus.on("user.logout", logger_a)
    bus.on_any(counter)

    bus.emit("user.login", user="alice")
    bus.emit("user.logout", user="bob")
    bus.emit("order.created", order_id=100)

    print("\nTotal events:", counter.get_count())

    print("\nRemoving logger_a from user.login...")
    bus.off("user.login", logger_a)
    bus.emit("user.login", user="carol")

    print("\nTotal events:", counter.get_count())
```

### R5-16：简易文本差异 (手写 diff + 格式化)

**原始测试程序**

```python
def diff_lines(old_text, new_text):
    """简易行级 diff：用最长公共子序列标记增删。"""
    a = old_text.strip().split("\n")
    b = new_text.strip().split("\n")
    m, n = len(a), len(b)

    # DP 表
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])

    # 回溯生成 diff
    i, j = m, n
    result = []
    while i > 0 and j > 0:
        if a[i - 1] == b[j - 1]:
            result.append((" ", a[i - 1]))
            i -= 1
            j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            result.append(("-", a[i - 1]))
            i -= 1
        else:
            result.append(("+", b[j - 1]))
            j -= 1
    while i > 0:
        result.append(("-", a[i - 1]))
        i -= 1
    while j > 0:
        result.append(("+", b[j - 1]))
        j -= 1
    result.reverse()
    return result


def format_diff(diff, old_name="old", new_name="new"):
    lines = ["--- {}".format(old_name), "+++ {}".format(new_name)]
    for op, line in diff:
        lines.append("{}{}".format(op, line))
    return "\n".join(lines)


def summary(diff):
    added = sum(1 for op, _ in diff if op == "+")
    removed = sum(1 for op, _ in diff if op == "-")
    same = sum(1 for op, _ in diff if op == " ")
    return {"added": added, "removed": removed, "unchanged": same}


if __name__ == "__main__":
    old = """line 1
line 2
line 3
line 4
line 5"""

    new = """line 1
line 2 modified
line 3
line 6
line 5"""

    diff = diff_lines(old, new)
    print("=== Diff ===")
    print(format_diff(diff))

    print("\n=== Summary ===")
    stats = summary(diff)
    for k, v in stats.items():
        print("  {:<12} {}".format(k, v))

    print("\n=== Another example ===")
    old2 = "a\nb\nc\nd\ne"
    new2 = "a\nc\nd\ne\nf"
    diff2 = diff_lines(old2, new2)
    print(format_diff(diff2))
    print("Stats:", summary(diff2))
```

### R5-19：简易多级缓存 (装饰器 + 分层)

**原始测试程序**

```python
def two_level_cache(l1_size=2, l2_size=5):
    """两级缓存装饰器：L1 小但快，L2 大但慢。"""
    def decorator(fn):
        l1 = {}
        l1_order = []
        l2 = {}
        l2_order = []
        stats = {"l1_hits": 0, "l2_hits": 0, "misses": 0}

        def wrapper(*args):
            # 尝试 L1
            if args in l1:
                stats["l1_hits"] += 1
                l1_order.remove(args)
                l1_order.append(args)
                return l1[args]

            # 尝试 L2
            if args in l2:
                stats["l2_hits"] += 1
                value = l2[args]
                # 提升到 L1
                l1[args] = value
                l1_order.append(args)
                if len(l1) > l1_size:
                    evicted = l1_order.pop(0)
                    del l1[evicted]
                return value

            # 未命中：计算
            stats["misses"] += 1
            value = fn(*args)
            l1[args] = value
            l1_order.append(args)
            if len(l1) > l1_size:
                evicted = l1_order.pop(0)
                del l1[evicted]
            l2[args] = value
            l2_order.append(args)
            if len(l2) > l2_size:
                evicted = l2_order.pop(0)
                del l2[evicted]
            return value

        wrapper.stats = stats
        wrapper.l1 = l1
        wrapper.l2 = l2
        return wrapper
    return decorator


@two_level_cache(l1_size=2, l2_size=4)
def expensive(n):
    print("    [computing] fib({})".format(n))
    if n < 2:
        return n
    return expensive(n - 1) + expensive(n - 2)


if __name__ == "__main__":
    print("=== Computing fib(8) with two-level cache ===")
    print("Result:", expensive(8))

    print("\n=== Stats ===")
    for k, v in expensive.stats.items():
        print("  {:<10} {}".format(k, v))

    print("\n=== L1 contents ===")
    for k, v in expensive.l1.items():
        print("  {} -> {}".format(k[0], v))

    print("\n=== L2 contents ===")
    for k, v in expensive.l2.items():
        print("  {} -> {}".format(k[0], v))

    print("\n=== Second call to fib(8) ===")
    expensive(8)
    print("Stats after:")
    for k, v in expensive.stats.items():
        print("  {:<10} {}".format(k, v))
```

### R6-21：简易规则引擎 (规则链 + 短路)

**原始测试程序**

```python
class Rule:
    def __init__(self, name, condition, action):
        self.name = name
        self.condition = condition
        self.action = action

    def apply(self, context):
        if self.condition(context):
            result = self.action(context)
            print("  [rule] {} -> {}".format(self.name, result))
            return result
        return None


class RuleEngine:
    def __init__(self):
        self.rules = []
        self.stop_on_match = False

    def add(self, name, condition, action):
        self.rules.append(Rule(name, condition, action))
        return self

    def run(self, context):
        print("=== Running rules on context: {} ===".format(context))
        results = []
        for rule in self.rules:
            result = rule.apply(context)
            if result is not None:
                results.append((rule.name, result))
                if self.stop_on_match:
                    print("  [engine] stopping on first match")
                    break
        return results


# 电商折扣规则
def setup_discount_engine():
    engine = RuleEngine()

    engine.add(
        "VIP 20% off",
        lambda c: c.get("is_vip") and c.get("total", 0) > 100,
        lambda c: c["total"] * 0.8,
    )
    engine.add(
        "Bulk 10% off",
        lambda c: c.get("quantity", 0) >= 10,
        lambda c: c["total"] * 0.9,
    )
    engine.add(
        "New user $5 off",
        lambda c: c.get("is_new_user"),
        lambda c: c["total"] - 5,
    )
    engine.add(
        "Free shipping over $50",
        lambda c: c.get("total", 0) >= 50,
        lambda c: "free shipping applied",
    )
    return engine


if __name__ == "__main__":
    engine = setup_discount_engine()

    print("=== Case 1: VIP, $200 order ===")
    results = engine.run({"is_vip": True, "total": 200, "quantity": 2})
    if results:
        final = min(r for _, r in results if isinstance(r, (int, float)))
        print("  best discount -> ${}".format(final))

    print("\n=== Case 2: Bulk order, $100 ===")
    engine.run({"total": 100, "quantity": 15})

    print("\n=== Case 3: New user, $30 ===")
    engine.run({"is_new_user": True, "total": 30})

    print("\n=== Case 4: stop on first match ===")
    engine2 = setup_discount_engine()
    engine2.stop_on_match = True
    engine2.run({"is_vip": True, "total": 200, "quantity": 15})
```

### R6-23：简易重试机制 (指数退避 + 装饰器)

**原始测试程序**

```python
def retry(max_attempts=3, backoff=2, exceptions=(Exception,)):
    """重试装饰器：指数退避，支持指定异常类型。"""
    def decorator(fn):
        def wrapper(*args, **kwargs):
            attempt = 0
            delay = 1
            while attempt < max_attempts:
                try:
                    result = fn(*args, **kwargs)
                    if attempt > 0:
                        print("  succeeded after {} retries".format(attempt))
                    return result
                except exceptions as e:
                    attempt += 1
                    if attempt >= max_attempts:
                        print("  [retry] giving up after {} attempts".format(
                            max_attempts))
                        raise
                    print("  [retry] attempt {} failed: {} -- retrying in {}s".format(
                        attempt, e, delay))
                    delay *= backoff
            return None
        wrapper.attempts = 0
        return wrapper
    return decorator


def flaky_operation(seed_value):
    """模拟不稳定操作：seed 决定第几次成功。"""
    state = {"count": 0}

    def operation():
        state["count"] += 1
        if state["count"] < seed_value:
            raise ConnectionError("temporary failure #{}".format(state["count"]))
        return "success on attempt {}".format(state["count"])

    return operation


@retry(max_attempts=4, backoff=2, exceptions=(ConnectionError,))
def fetch_data(seed_value):
    op = flaky_operation(seed_value)
    return op()


def safe_divide(a, b):
    if b == 0:
        raise ZeroDivisionError("divide by zero")
    return a / b


@retry(max_attempts=2, backoff=1, exceptions=(ZeroDivisionError,))
def calc(a, b):
    return safe_divide(a, b)


if __name__ == "__main__":
    print("=== Retry with 3rd success ===")
    print("Result:", fetch_data(3))

    print("\n=== Retry with 1st success ===")
    print("Result:", fetch_data(1))

    print("\n=== Retry with 5th success (fails, max=4) ===")
    try:
        fetch_data(5)
    except ConnectionError as e:
        print("  Final error:", e)

    print("\n=== Retry ZeroDivision ===")
    try:
        calc(10, 0)
    except ZeroDivisionError as e:
        print("  Final error:", e)
```

### R6-27：简易命令解析器 (嵌套子命令)

**原始测试程序**

```python
class Command:
    def __init__(self, name, handler, help_text=""):
        self.name = name
        self.handler = handler
        self.help_text = help_text
        self.children = {}

    def add_sub(self, name, handler, help_text=""):
        self.children[name] = Command(name, handler, help_text)
        return self.children[name]


class CommandParser:
    def __init__(self, prog):
        self.prog = prog
        self.root = Command(prog, None)
        self.history = []

    def command(self, path, help_text=""):
        """装饰器：注册命令，path 用空格分隔，如 'db migrate'."""
        parts = path.split()
        node = self.root
        for part in parts:
            if part not in node.children:
                node.children[part] = Command(part, None)
            node = node.children[part]

        def decorator(fn):
            node.handler = fn
            node.help_text = help_text
            return fn
        return decorator

    def parse(self, args):
        """解析命令行参数列表并执行。"""
        if not args:
            self._print_help(self.root)
            return None

        cmd_path = [args[0]]
        node = self.root.children.get(args[0])
        if node is None:
            print("  Unknown command: {}".format(args[0]))
            return None

        i = 1
        while i < len(args) and args[i] in node.children:
            node = node.children[args[i]]
            cmd_path.append(args[i])
            i += 1

        if node.handler is None:
            # 有子命令但没有 handler，显示帮助
            self._print_help(node, prefix=" ".join(cmd_path))
            return None

        rest = args[i:]
        self.history.append((" ".join(cmd_path), rest))
        print("  executing: {}{}".format(" ".join(cmd_path),
                                         " " + str(rest) if rest else ""))
        return node.handler(rest)

    def _print_help(self, node, prefix=""):
        print("  Usage: {} <command> [args]".format(
            (prefix + " " + node.name).strip()))
        if node.help_text:
            print("    {}".format(node.help_text))
        if node.children:
            print("  Subcommands:")
            for name in sorted(node.children):
                child = node.children[name]
                print("    {:<12} {}".format(name, child.help_text))


if __name__ == "__main__":
    parser = CommandParser("mytool")

    @parser.command("greet", "Say hello")
    def greet(args):
        name = args[0] if args else "world"
        return "Hello, {}!".format(name)

    @parser.command("math add", "Add two numbers")
    def math_add(args):
        if len(args) < 2:
            return "Usage: math add <a> <b>"
        return int(args[0]) + int(args[1])

    @parser.command("math mul", "Multiply two numbers")
    def math_mul(args):
        if len(args) < 2:
            return "Usage: math mul <a> <b>"
        return int(args[0]) * int(args[1])

    @parser.command("db migrate", "Run database migrations")
    def db_migrate(args):
        version = args[0] if args else "latest"
        return "migrating to version {}".format(version)

    @parser.command("db rollback", "Rollback last migration")
    def db_rollback(args):
        return "rolled back 1 step"

    print("=== Parse commands ===")
    test_commands = [
        ["greet", "Alice"],
        ["greet"],
        ["math", "add", "3", "4"],
        ["math", "mul", "5", "6"],
        ["math"],
        ["db", "migrate", "v2"],
        ["db", "rollback"],
        ["unknown"],
        [],
    ]
    for cmd in test_commands:
        print("\n>>", cmd)
        result = parser.parse(cmd)
        if result is not None:
            print("  result:", result)

    print("\n=== History ===")
    for cmd, args in parser.history:
        print("  {} {}".format(cmd, args))
```

### R7-39：简易日程冲突检测 (区间 + 排序)

**原始测试程序**

```python
class Interval:
    def __init__(self, start, end, label=""):
        self.start = start
        self.end = end
        self.label = label

    def overlaps(self, other):
        return self.start < other.end and other.start < self.end

    def __lt__(self, other):
        return self.start < other.start

    def __repr__(self):
        return "[{}-{}]{}".format(self.start, self.end,
                                  " " + self.label if self.label else "")


class Scheduler:
    def __init__(self):
        self.events = []

    def add(self, start, end, label=""):
        if start >= end:
            raise ValueError("start must be before end")
        self.events.append(Interval(start, end, label))
        return self

    def find_conflicts(self):
        """用扫描线算法找所有冲突对。"""
        sorted_events = sorted(self.events)
        conflicts = []
        active = []
        for event in sorted_events:
            active = [a for a in active if a.end > event.start]
            for a in active:
                conflicts.append((a, event))
            active.append(event)
        return conflicts

    def merge_intervals(self):
        """合并重叠区间。"""
        if not self.events:
            return []
        sorted_events = sorted(self.events)
        merged = [sorted_events[0]]
        for event in sorted_events[1:]:
            last = merged[-1]
            if event.start <= last.end:
                merged[-1] = Interval(last.start, max(last.end, event.end),
                                      last.label + "+" + event.label if event.label else last.label)
            else:
                merged.append(event)
        return merged

    def free_slots(self, day_start, day_end):
        """找出空闲时段。"""
        merged = self.merge_intervals()
        free = []
        cursor = day_start
        for interval in merged:
            if interval.start > cursor:
                free.append(Interval(cursor, interval.start, "free"))
            cursor = max(cursor, interval.end)
        if cursor < day_end:
            free.append(Interval(cursor, day_end, "free"))
        return free

    def busiest_hour(self):
        """找出最忙的一小时。"""
        counts = {}
        for e in self.events:
            for hour in range(e.start, e.end):
                counts[hour] = counts.get(hour, 0) + 1
        if not counts:
            return None
        return max(counts.items(), key=lambda x: x[1])


if __name__ == "__main__":
    s = Scheduler()
    s.add(9, 11, "meeting")
    s.add(10, 12, "workshop")
    s.add(13, 14, "lunch")
    s.add(14, 16, "review")
    s.add(15, 17, "interview")
    s.add(18, 19, "gym")

    print("=== Events ===")
    for e in sorted(s.events):
        print("  ", e)

    print("\n=== Conflicts ===")
    conflicts = s.find_conflicts()
    if conflicts:
        for a, b in conflicts:
            print("  {} overlaps {}".format(a, b))
    else:
        print("  none")

    print("\n=== Merged intervals ===")
    for i in s.merge_intervals():
        print("  ", i)

    print("\n=== Free slots (8:00 - 20:00) ===")
    for slot in s.free_slots(8, 20):
        print("  ", slot)

    print("\n=== Busiest hour ===")
    hour, count = s.busiest_hour()
    print("  {}:00 with {} events".format(hour, count))

    print("\n=== Hourly load ===")
    counts = {}
    for e in s.events:
        for h in range(e.start, e.end):
            counts[h] = counts.get(h, 0) + 1
    for h in range(8, 20):
        c = counts.get(h, 0)
        bar = "#" * c
        print("  {:>2}:00  {} {}".format(h, bar, c))
```
