# MiniPy round 6 · 原报告中本轮已通过的完整程序

### R1-19：手写依赖注入容器

**原始测试程序**

```python
class Container:
    """Simple dependency injection container with lazy singletons."""

    def __init__(self):
        self._factories = {}
        self._singletons = {}
        self._instances = {}

    def register(self, name, factory, singleton=False):
        self._factories[name] = (factory, singleton)
        return self

    def register_instance(self, name, instance):
        self._instances[name] = instance
        return self

    def resolve(self, name):
        if name in self._instances:
            return self._instances[name]
        if name in self._singletons:
            return self._singletons[name]
        if name not in self._factories:
            raise KeyError("No registration for: {}".format(name))
        factory, singleton = self._factories[name]
        instance = factory(self)
        if singleton:
            self._singletons[name] = instance
        return instance

    def __repr__(self):
        return "Container(factories={}, singletons={}, instances={})".format(
            list(self._factories.keys()),
            list(self._singletons.keys()),
            list(self._instances.keys()))


class Logger:
    def __init__(self, name):
        self.name = name

    def log(self, msg):
        print("  [{}] {}".format(self.name, msg))


class Database:
    def __init__(self, dsn):
        self.dsn = dsn
        self.connected = True
        self.query_count = 0

    def query(self, sql):
        self.query_count += 1
        return "result-of-{}".format(self.query_count)


class UserRepository:
    def __init__(self, db, logger):
        self.db = db
        self.logger = logger

    def find(self, uid):
        self.logger.log("finding user {}".format(uid))
        return self.db.query("SELECT * FROM users WHERE id={}".format(uid))


class UserService:
    def __init__(self, repo, logger):
        self.repo = repo
        self.logger = logger

    def get_profile(self, uid):
        self.logger.log("service: profile for {}".format(uid))
        return self.repo.find(uid)


if __name__ == "__main__":
    container = Container()

    # Register factories (some singleton, some transient)
    container.register(
        "logger",
        lambda c: Logger("main"),
        singleton=True
    )
    container.register(
        "db",
        lambda c: Database("postgres://localhost/mydb"),
        singleton=True
    )
    container.register(
        "repo",
        lambda c: UserRepository(c.resolve("db"), c.resolve("logger")),
        singleton=False
    )
    container.register(
        "user_service",
        lambda c: UserService(c.resolve("repo"), c.resolve("logger")),
        singleton=True
    )

    print("Container:", container)

    print("\nResolving user_service:")
    svc = container.resolve("user_service")
    print("  get_profile(1):", svc.get_profile(1))
    print("  get_profile(2):", svc.get_profile(2))

    print("\nSingleton check:")
    db1 = container.resolve("db")
    db2 = container.resolve("db")
    print("  same db:", db1 is db2)
    print("  query_count:", db1.query_count)

    print("\nTransient repo check:")
    r1 = container.resolve("repo")
    r2 = container.resolve("repo")
    print("  same repo:", r1 is r2)
```

### R1-25：手写可组合的中间件管道 (HTTP 请求模拟)

**原始测试程序**

```python
class Request:
    def __init__(self, method, path, headers=None, body=None):
        self.method = method
        self.path = path
        self.headers = headers or {}
        self.body = body
        self.attributes = {}

    def __repr__(self):
        return "Request({} {})".format(self.method, self.path)


class Response:
    def __init__(self, status, body=""):
        self.status = status
        self.body = body

    def __repr__(self):
        return "Response({}, {!r})".format(self.status, self.body)


def compose_middleware(middlewares, final_handler):
    """Compose a chain of middleware around a final handler."""
    handler = final_handler
    for mw in reversed(middlewares):
        handler = mw(handler)
    return handler


def logging_mw(next_handler):
    def handler(req):
        print("  [log] --> {} {}".format(req.method, req.path))
        resp = next_handler(req)
        print("  [log] <-- {} {}".format(resp.status, resp.body[:20]))
        return resp
    return handler


def auth_mw(next_handler):
    def handler(req):
        token = req.headers.get("Authorization", "")
        if not token.startswith("Bearer "):
            return Response(401, "Unauthorized")
        req.attributes["user"] = "alice"
        return next_handler(req)
    return handler


def rate_limit_mw(max_per_window=2):
    counter = {"count": 0}

    def mw(next_handler):
        def handler(req):
            counter["count"] += 1
            if counter["count"] > max_per_window:
                return Response(429, "Too Many Requests")
            return next_handler(req)
        return handler
    return mw


def cors_mw(next_handler):
    def handler(req):
        resp = next_handler(req)
        resp.headers = getattr(resp, "headers", {})
        resp.headers["Access-Control-Allow-Origin"] = "*"
        return resp
    return handler


def final_handler(req):
    if req.path == "/hello":
        return Response(200, "Hello, {}!".format(req.attributes.get("user", "guest")))
    if req.path == "/error":
        return Response(500, "Server Error")
    return Response(404, "Not Found")


if __name__ == "__main__":
    app = compose_middleware(
        [logging_mw, auth_mw, rate_limit_mw(max_per_window=2), cors_mw],
        final_handler
    )

    requests = [
        Request("GET", "/hello", {"Authorization": "Bearer token123"}),
        Request("GET", "/hello", {"Authorization": "Bearer token123"}),
        Request("GET", "/hello", {"Authorization": "Bearer token123"}),  # 429
        Request("GET", "/hello"),  # 401
    ]

    print("=== Request pipeline ===")
    for req in requests:
        print("\nProcessing: {}".format(req))
        resp = app(req)
        print("  Result: {}".format(resp))
        print("  Headers:", getattr(resp, "headers", {}))
```

### R2-26：库存管理系统 (业务逻辑 + 事务)

**原始测试程序**

```python
class OutOfStockError(Exception):
    pass


class InventoryItem:
    def __init__(self, sku, name, quantity, unit_price):
        self.sku = sku
        self.name = name
        self.quantity = quantity
        self.unit_price = unit_price
        self.reserved = 0

    @property
    def available(self):
        return self.quantity - self.reserved

    def __repr__(self):
        return "Item({}, {!r}, qty={}, avail={}, price={})".format(
            self.sku, self.name, self.quantity, self.available, self.unit_price)


class Inventory:
    def __init__(self):
        self.items = {}
        self.audit_log = []

    def add_item(self, item):
        self.items[item.sku] = item
        self.audit_log.append(("add", item.sku, item.quantity))

    def reserve(self, sku, qty):
        item = self.items.get(sku)
        if item is None:
            raise KeyError("Unknown SKU: {}".format(sku))
        if item.available < qty:
            raise OutOfStockError(
                "{}: need {}, available {}".format(sku, qty, item.available))
        item.reserved += qty
        self.audit_log.append(("reserve", sku, qty))
        return item

    def release(self, sku, qty):
        item = self.items[sku]
        item.reserved = max(0, item.reserved - qty)
        self.audit_log.append(("release", sku, qty))

    def commit_sale(self, sku, qty):
        item = self.items[sku]
        if item.reserved < qty:
            raise ValueError("Cannot commit more than reserved")
        item.reserved -= qty
        item.quantity -= qty
        self.audit_log.append(("sale", sku, qty))
        return item.unit_price * qty

    def total_value(self):
        return sum(i.quantity * i.unit_price for i in self.items.values())


class OrderLine:
    def __init__(self, sku, qty):
        self.sku = sku
        self.qty = qty


class Order:
    """Order with atomic reserve/commit or rollback."""

    def __init__(self, order_id, lines):
        self.order_id = order_id
        self.lines = lines
        self.status = "pending"
        self.total = 0.0

    def place(self, inventory):
        reserved = []
        try:
            for line in self.lines:
                inventory.reserve(line.sku, line.qty)
                reserved.append(line)
            self.total = sum(
                inventory.items[l.sku].unit_price * l.qty for l in self.lines)
            for line in self.lines:
                inventory.commit_sale(line.sku, line.qty)
            self.status = "completed"
            print("  Order {} completed, total = ${:.2f}".format(
                self.order_id, self.total))
        except (OutOfStockError, KeyError) as e:
            print("  Order {} failed: {}".format(self.order_id, e))
            for line in reserved:
                inventory.release(line.sku, line.qty)
            self.status = "failed"


if __name__ == "__main__":
    inv = Inventory()
    inv.add_item(InventoryItem("A001", "Laptop", 5, 999.99))
    inv.add_item(InventoryItem("B002", "Mouse", 50, 29.99))
    inv.add_item(InventoryItem("C003", "Keyboard", 2, 79.99))

    print("Initial inventory:")
    for item in inv.items.values():
        print("  ", item)
    print("Total value: ${:.2f}".format(inv.total_value()))

    print("\nOrder 1 (should succeed):")
    o1 = Order("ORD-001", [OrderLine("A001", 2), OrderLine("B002", 3)])
    o1.place(inv)

    print("\nOrder 2 (should fail on C003):")
    o2 = Order("ORD-002", [OrderLine("A001", 1), OrderLine("C003", 5)])
    o2.place(inv)

    print("\nFinal inventory:")
    for item in inv.items.values():
        print("  ", item)
    print("Audit log entries:", len(inv.audit_log))
```

### R2-29：简易日志分析器 (解析 + 聚合)

**原始测试程序**

```python
LOG_DATA = """\
2024-01-15 10:00:01 INFO  [auth] user alice logged in
2024-01-15 10:00:05 INFO  [api]  GET /users/1 200
2024-01-15 10:00:15 WARN  [db]   slow query 1200ms
2024-01-15 10:00:20 ERROR [api]  GET /users/2 500 internal
2024-01-15 10:01:00 INFO  [api]  POST /orders 201
2024-01-15 10:01:10 INFO  [auth] user bob logged in
2024-01-15 10:02:00 ERROR [db]   connection timeout
2024-01-15 10:02:30 INFO  [api]  GET /products 200
2024-01-15 10:03:00 WARN  [api]  GET /users/3 404 not found
2024-01-15 10:03:15 ERROR [auth] failed login for charlie
"""


class LogEntry:
    __slots__ = ("date", "time", "level", "module", "message", "hour")

    def __init__(self, date, time, level, module, message):
        self.date = date
        self.time = time
        self.level = level
        self.module = module
        self.message = message
        self.hour = time.split(":")[0]

    def __repr__(self):
        return "LogEntry({} {} [{}] {})".format(
            self.time, self.level, self.module, self.message)


class LogAnalyzer:
    def __init__(self, raw_text):
        self.entries = []
        self._parse(raw_text)

    def _parse(self, raw):
        for line in raw.strip().split("\n"):
            if not line.strip():
                continue
            parts = line.split()
            if len(parts) < 5:
                continue
            date, time, level, module = parts[0], parts[1], parts[2], parts[3]
            message = " ".join(parts[4:])
            module = module.strip("[]")
            self.entries.append(LogEntry(date, time, level, module, message))

    def count_by_level(self):
        counts = {}
        for e in self.entries:
            counts[e.level] = counts.get(e.level, 0) + 1
        return counts

    def count_by_hour(self):
        result = {}
        for e in self.entries:
            result[e.hour] = result.get(e.hour, 0) + 1
        return result

    def errors(self):
        return [e for e in self.entries if e.level in ("ERROR", "WARN")]

    def count_by_module(self):
        counts = {}
        for e in self.entries:
            counts[e.module] = counts.get(e.module, 0) + 1
        return counts

    def status_codes(self):
        """Extract HTTP status codes from api messages."""
        codes = {}
        for e in self.entries:
            if e.module != "api":
                continue
            parts = e.message.split()
            for p in parts:
                if p.isdigit() and 100 <= int(p) < 600:
                    codes[p] = codes.get(p, 0) + 1
                    break
        return codes

    def slow_queries(self):
        """Extract slow query times (in ms)."""
        results = []
        for e in self.entries:
            if "slow query" in e.message:
                for token in e.message.split():
                    if token.endswith("ms") and token[:-2].isdigit():
                        results.append(int(token[:-2]))
        return results

    def report(self):
        print("=== Log Analysis Report ===")
        print("Total entries:", len(self.entries))

        print("\nBy level:")
        for level, count in sorted(self.count_by_level().items()):
            print("  {:<6} {}".format(level, count))

        print("\nBy module:")
        for module, count in sorted(self.count_by_module().items()):
            print("  {:<6} {}".format(module, count))

        print("\nBy hour:")
        for hour, count in sorted(self.count_by_hour().items()):
            print("  {}:00  {}".format(hour, count))

        print("\nHTTP status codes:")
        for code, count in sorted(self.status_codes().items()):
            print("  {}  {}".format(code, count))

        slow = self.slow_queries()
        if slow:
            print("\nSlow queries: {}".format(slow))
            print("  avg: {:.1f}ms, max: {}ms".format(
                sum(slow) / len(slow), max(slow)))

        print("\nErrors and warnings:")
        for e in self.errors():
            print("  {} {} {}".format(e.time, e.level, e.message))


if __name__ == "__main__":
    analyzer = LogAnalyzer(LOG_DATA)
    analyzer.report()
```

### R2-34：简易版本控制系统 (diff + patch)

**原始测试程序**

```python
def lcs_matrix(a, b):
    """LCS dynamic programming matrix."""
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1] + 1
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp


def diff_lines(old, new):
    """Produce a line-level diff as a list of (op, line).
    op in {' ', '-', '+'}."""
    a = old.split("\n")
    b = new.split("\n")
    dp = lcs_matrix(a, b)
    i, j = len(a), len(b)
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


def apply_diff(old, diff):
    """Apply a diff to produce new text."""
    lines = old.split("\n")
    new_lines = []
    old_idx = 0
    for op, line in diff:
        if op == " ":
            new_lines.append(lines[old_idx])
            old_idx += 1
        elif op == "-":
            old_idx += 1
        elif op == "+":
            new_lines.append(line)
    return "\n".join(new_lines)


def format_diff(diff, old_label="old", new_label="new"):
    out = ["--- {}".format(old_label), "+++ {}".format(new_label)]
    for op, line in diff:
        out.append("{}{}".format(op, line))
    return "\n".join(out)


class Version:
    __slots__ = ("vid", "content", "parent", "message")

    def __init__(self, vid, content, parent, message):
        self.vid = vid
        self.content = content
        self.parent = parent
        self.message = message

    def __repr__(self):
        return "v{} {!r}".format(self.vid, self.message)


class Repo:
    """Simple version control system."""

    def __init__(self):
        self.versions = []
        self.head = None

    def commit(self, content, message):
        vid = len(self.versions) + 1
        v = Version(vid, content, self.head, message)
        self.versions.append(v)
        self.head = vid
        print("  commit v{}: {}".format(vid, message))
        return v

    def get(self, vid=None):
        if vid is None:
            vid = self.head
        return self.versions[vid - 1].content

    def log(self):
        for v in reversed(self.versions):
            print("  v{}: {!r}{}".format(
                v.vid, v.message,
                "  <- HEAD" if v.vid == self.head else ""))

    def show_diff(self, from_vid, to_vid):
        old = self.get(from_vid)
        new = self.get(to_vid)
        d = diff_lines(old, new)
        return format_diff(d, "v{}".format(from_vid), "v{}".format(to_vid))


if __name__ == "__main__":
    repo = Repo()

    v1 = "def greet(name):\n    return 'Hello, ' + name\n"
    repo.commit(v1, "initial version")

    v2 = "def greet(name):\n    if not name:\n        return 'Hello, stranger'\n    return 'Hello, ' + name\n"
    repo.commit(v2, "handle empty name")

    v3 = ("def greet(name):\n"
          "    if not name:\n"
          "        name = 'stranger'\n"
          "    return 'Hello, ' + name\n")
    repo.commit(v3, "refactor")

    print("\n=== Log ===")
    repo.log()

    print("\n=== Diff v1 -> v2 ===")
    print(repo.show_diff(1, 2))

    print("\n=== Diff v2 -> v3 ===")
    print(repo.show_diff(2, 3))

    print("\n=== Diff v1 -> v3 ===")
    print(repo.show_diff(1, 3))

    # Verify apply_diff produces v3 from v1 + diff
    diff = diff_lines(repo.get(1), repo.get(3))
    rebuilt = apply_diff(repo.get(1), diff)
    print("\n=== Patch verification ===")
    print("  Apply v1->v3 diff to v1 equals v3:", rebuilt == repo.get(3))
```

### R3-01：待办事项清单 (基础 OOP)

**原始测试程序**

```python
class TodoItem:
    def __init__(self, title, priority="normal"):
        self.title = title
        self.priority = priority
        self.done = False

    def complete(self):
        self.done = True

    def __repr__(self):
        mark = "[x]" if self.done else "[ ]"
        return "{} {} ({})".format(mark, self.title, self.priority)


class TodoList:
    def __init__(self):
        self.items = []

    def add(self, title, priority="normal"):
        self.items.append(TodoItem(title, priority))

    def complete(self, index):
        if 0 <= index < len(self.items):
            self.items[index].complete()

    def show(self):
        print("=== Todo List ===")
        for i, item in enumerate(self.items):
            print("  {}. {}".format(i + 1, item))
        remaining = sum(1 for i in self.items if not i.done)
        print("  Remaining: {}".format(remaining))


if __name__ == "__main__":
    todo = TodoList()
    todo.add("Buy groceries", "high")
    todo.add("Read a book", "low")
    todo.add("Fix the bug", "high")
    todo.add("Call mom")
    todo.show()

    print("\nCompleting item 1 and 3...")
    todo.complete(0)
    todo.complete(2)
    todo.show()
```

### R3-08：简易文本 RPG (回合制战斗)

**原始测试程序**

```python
class Fighter:
    def __init__(self, name, hp, attack, defense):
        self.name = name
        self.max_hp = hp
        self.hp = hp
        self.attack = attack
        self.defense = defense
        self.potions = 2

    def is_alive(self):
        return self.hp > 0

    def take_damage(self, damage):
        actual = max(1, damage - self.defense)
        self.hp = max(0, self.hp - actual)
        return actual

    def heal(self):
        if self.potions > 0:
            self.potions -= 1
            amount = 20
            self.hp = min(self.max_hp, self.hp + amount)
            return amount
        return 0

    def __repr__(self):
        bar_len = 10
        filled = int(bar_len * self.hp / self.max_hp)
        bar = "#" * filled + "-" * (bar_len - filled)
        return "{:<6} [{}] {}/{}".format(self.name, bar, self.hp, self.max_hp)


def battle(hero, enemy):
    print("=== Battle: {} vs {} ===".format(hero.name, enemy.name))
    round_num = 0
    while hero.is_alive() and enemy.is_alive() and round_num < 30:
        round_num += 1
        print("\nRound {}:".format(round_num))

        # Hero attacks
        dmg = enemy.take_damage(hero.attack)
        print("  {} attacks {} for {} damage".format(hero.name, enemy.name, dmg))

        # Hero heals if low HP
        if hero.hp < hero.max_hp * 0.3 and hero.potions > 0:
            amount = hero.heal()
            if amount > 0:
                print("  {} uses potion, heals {}".format(hero.name, amount))

        if not enemy.is_alive():
            print("\n  {} is defeated!".format(enemy.name))
            break

        # Enemy attacks
        dmg = hero.take_damage(enemy.attack)
        print("  {} attacks {} for {} damage".format(enemy.name, hero.name, dmg))

        print("  {} {}".format(hero, enemy))

    print("\n=== Result ===")
    if hero.is_alive() and not enemy.is_alive():
        print("  {} wins after {} rounds!".format(hero.name, round_num))
    elif enemy.is_alive() and not hero.is_alive():
        print("  {} wins after {} rounds!".format(enemy.name, round_num))
    else:
        print("  Draw after {} rounds".format(round_num))


if __name__ == "__main__":
    hero = Fighter("Hero", hp=100, attack=18, defense=5)
    enemy = Fighter("Goblin", hp=80, attack=15, defense=3)
    battle(hero, enemy)

    print("\n" + "=" * 40 + "\n")
    hero2 = Fighter("Knight", hp=120, attack=15, defense=8)
    boss = Fighter("Dragon", hp=150, attack=25, defense=6)
    battle(hero2, boss)
```

### R5-17：简易资源池 (上下文管理器 + 队列)

**原始测试程序**

```python
class Resource:
    _next_id = 1

    def __init__(self):
        self.id = Resource._next_id
        Resource._next_id += 1
        self.in_use = False

    def __repr__(self):
        return "Resource#{}".format(self.id)


class ResourcePool:
    """资源池：acquire / release，支持 with 上下文管理。"""

    def __init__(self, size):
        self.available = [Resource() for _ in range(size)]
        self.in_use = set()
        self.total = size
        self.max_used = 0

    def acquire(self):
        if not self.available:
            raise RuntimeError("No resources available")
        res = self.available.pop(0)
        res.in_use = True
        self.in_use.add(res)
        self.max_used = max(self.max_used, len(self.in_use))
        print("  acquired: {} ({} in use, {} free)".format(
            res, len(self.in_use), len(self.available)))
        return res

    def release(self, res):
        if res not in self.in_use:
            return False
        res.in_use = False
        self.in_use.remove(res)
        self.available.append(res)
        print("  released: {} ({} in use, {} free)".format(
            res, len(self.in_use), len(self.available)))
        return True

    def use(self):
        """返回一个上下文管理器，进入时 acquire，退出时 release。"""
        pool = self

        class _Ctx:
            def __enter__(self):
                self.res = pool.acquire()
                return self.res

            def __exit__(self, *args):
                pool.release(self.res)
                return False

        return _Ctx()


if __name__ == "__main__":
    pool = ResourcePool(size=2)

    print("=== Use 2 resources ===")
    with pool.use() as r1:
        print("  using", r1)
        with pool.use() as r2:
            print("  using", r2)

    print("\n=== After release ===")
    print("  in use:", len(pool.in_use), "| available:", len(pool.available))

    print("\n=== Try to over-acquire ===")
    with pool.use() as r1:
        with pool.use() as r2:
            try:
                pool.acquire()  # 超过限制
            except RuntimeError as e:
                print("  Error:", e)

    print("\n=== Stats ===")
    print("  total resources:", pool.total)
    print("  max used at once:", pool.max_used)
```

### R6-26：简易对象池 (上下文管理器 + 生成器)

**原始测试程序**

```python
class PooledObject:
    _next_id = 1

    def __init__(self, kind):
        self.id = PooledObject._next_id
        PooledObject._next_id += 1
        self.kind = kind
        self.uses = 0

    def use(self):
        self.uses += 1
        return "{}#{} (use #{} )".format(self.kind, self.id, self.uses)

    def __repr__(self):
        return "{}(id={}, uses={})".format(self.kind, self.id, self.uses)


class ObjectPool:
    """对象池，带过期时间和最大容量。"""

    def __init__(self, factory, max_size=3, max_uses=3):
        self.factory = factory
        self.max_size = max_size
        self.max_uses = max_uses
        self.free = []
        self.in_use = set()
        self.created = 0
        self.reused = 0

    def _create(self):
        obj = self.factory()
        self.created += 1
        return obj

    def acquire(self):
        # 尝试从空闲池取一个未过期的
        while self.free:
            obj = self.free.pop()
            if obj.uses < self.max_uses:
                self.reused += 1
                print("  acquire (reuse): {}".format(obj))
                self.in_use.add(obj)
                return obj
            print("  discard expired: {}".format(obj))

        if len(self.in_use) >= self.max_size:
            raise RuntimeError("Pool exhausted")

        obj = self._create()
        print("  acquire (new): {}".format(obj))
        self.in_use.add(obj)
        return obj

    def release(self, obj):
        if obj not in self.in_use:
            return False
        self.in_use.remove(obj)
        if obj.uses < self.max_uses:
            self.free.append(obj)
            print("  release -> back to pool: {}".format(obj))
        else:
            print("  release -> discarded (too many uses): {}".format(obj))
        return True

    def use_resource(self):
        """上下文管理器：自动 acquire/release。"""
        pool = self

        class _Ctx:
            def __enter__(self):
                self.obj = pool.acquire()
                return self.obj

            def __exit__(self, *args):
                pool.release(self.obj)
                return False

        return _Ctx()

    def stats(self):
        print("\n=== Pool stats ===")
        print("  created: {}".format(self.created))
        print("  reused:  {}".format(self.reused))
        print("  free:    {}".format(len(self.free)))
        print("  in use:  {}".format(len(self.in_use)))


def make_connection():
    return PooledObject("conn")


if __name__ == "__main__":
    pool = ObjectPool(make_connection, max_size=3, max_uses=2)

    print("=== Round 1: use 2 connections ===")
    with pool.use_resource() as conn:
        print("    using", conn)
        print("    result:", conn.use())
        with pool.use_resource() as conn2:
            print("    using", conn2)
            print("    result:", conn2.use())

    print("\n=== Round 2: reuse ===")
    for _ in range(3):
        with pool.use_resource() as conn:
            print("    using", conn)
            print("    result:", conn.use())

    print("\n=== Round 3: exhaust pool ===")
    try:
        with pool.use_resource() as c1:
            with pool.use_resource() as c2:
                with pool.use_resource() as c3:
                    print("    3 in use, trying 4th...")
                    pool.acquire()
    except RuntimeError as e:
        print("    Error:", e)

    pool.stats()
```

### R6-29：简易事件溯源 (事件重放)

**原始测试程序**

```python
class Event:
    def __init__(self, seq, event_type, data):
        self.seq = seq
        self.event_type = event_type
        self.data = data

    def __repr__(self):
        return "Event#{} {} {}".format(self.seq, self.event_type, self.data)


class EventStore:
    """事件存储：追加、读取、重放。"""

    def __init__(self):
        self.events = []
        self._seq = 0

    def append(self, event_type, data):
        self._seq += 1
        event = Event(self._seq, event_type, data)
        self.events.append(event)
        print("  appended: {}".format(event))
        return event

    def replay(self, from_seq=0):
        """从指定序列号开始重放事件。"""
        return [e for e in self.events if e.seq > from_seq]

    def filter_by(self, event_type):
        return [e for e in self.events if e.event_type == event_type]

    def count(self):
        return len(self.events)


class BankAccount:
    """通过重放事件重建状态的银行账户。"""

    def __init__(self, account_id, store):
        self.account_id = account_id
        self.store = store
        self.balance = 0
        self.last_processed_seq = 0

    def apply(self, event):
        if event.event_type == "deposit":
            self.balance += event.data["amount"]
        elif event.event_type == "withdraw":
            self.balance -= event.data["amount"]
        elif event.event_type == "transfer_out":
            self.balance -= event.data["amount"]
        elif event.event_type == "transfer_in":
            self.balance += event.data["amount"]
        self.last_processed_seq = event.seq

    def sync(self):
        """重放所有新事件。"""
        new_events = self.store.replay(self.last_processed_seq)
        for event in new_events:
            if event.data.get("account_id") == self.account_id:
                self.apply(event)
        print("  [{}] synced: balance={}, last_seq={}".format(
            self.account_id, self.balance, self.last_processed_seq))

    def deposit(self, amount):
        self.store.append("deposit", {"account_id": self.account_id,
                                      "amount": amount})
        self.sync()

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("Insufficient funds: have {}, need {}".format(
                self.balance, amount))
        self.store.append("withdraw", {"account_id": self.account_id,
                                       "amount": amount})
        self.sync()

    def __repr__(self):
        return "Account({}, balance={})".format(self.account_id, self.balance)


if __name__ == "__main__":
    store = EventStore()

    alice = BankAccount("alice", store)
    bob = BankAccount("bob", store)

    print("=== Alice deposits 100 ===")
    alice.deposit(100)

    print("\n=== Bob deposits 50 ===")
    bob.deposit(50)

    print("\n=== Alice withdraws 30 ===")
    alice.withdraw(30)

    print("\n=== Alice deposits 25 ===")
    alice.deposit(25)

    print("\n=== Current states ===")
    print("  ", alice)
    print("  ", bob)

    print("\n=== Replay from scratch (rebuild all accounts) ===")
    fresh_store = store
    alice2 = BankAccount("alice", fresh_store)
    alice2.sync()
    print("  rebuilt alice:", alice2)

    print("\n=== Event statistics ===")
    print("  Total events:", store.count())
    print("  Deposit events:", len(store.filter_by("deposit")))
    print("  Withdraw events:", len(store.filter_by("withdraw")))

    print("\n=== All events ===")
    for e in store.events:
        print("  ", e)
```

### R7-31：简易几何计算器 (向量 + 多边形)

**原始测试程序**

```python
class Vec2:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, other):
        return Vec2(self.x + other.x, self.y + other.y)

    def __sub__(self, other):
        return Vec2(self.x - other.x, self.y - other.y)

    def __mul__(self, k):
        return Vec2(self.x * k, self.y * k)

    def dot(self, other):
        return self.x * other.x + self.y * other.y

    def cross(self, other):
        return self.x * other.y - self.y * other.x

    def length(self):
        return (self.x ** 2 + self.y ** 2) ** 0.5

    def __repr__(self):
        return "({:.2f}, {:.2f})".format(self.x, self.y)


def polygon_area(points):
    """鞋带公式计算多边形面积。"""
    total = 0
    n = len(points)
    for i in range(n):
        p1 = points[i]
        p2 = points[(i + 1) % n]
        total += p1.cross(p2)
    return abs(total) / 2.0


def is_convex(points):
    """检查多边形是否为凸多边形。"""
    n = len(points)
    sign = None
    for i in range(n):
        a = points[i]
        b = points[(i + 1) % n]
        c = points[(i + 2) % n]
        cross = (b - a).cross(c - b)
        if cross != 0:
            if sign is None:
                sign = cross > 0
            elif sign != (cross > 0):
                return False
    return True


def distance_point_to_line(p, a, b):
    """点 p 到直线 ab 的距离。"""
    ab = b - a
    ap = p - a
    if ab.length() == 0:
        return ap.length()
    proj = ap.dot(ab) / (ab.length() ** 2)
    closest = a + ab * proj
    return (p - closest).length()


if __name__ == "__main__":
    # 三角形
    tri = [Vec2(0, 0), Vec2(4, 0), Vec2(0, 3)]
    print("=== Triangle ===")
    print("  points:", tri)
    print("  area:  {:.2f}".format(polygon_area(tri)))
    print("  convex:", is_convex(tri))

    # 正方形
    sq = [Vec2(0, 0), Vec2(4, 0), Vec2(4, 4), Vec2(0, 4)]
    print("\n=== Square ===")
    print("  area:  {:.2f}".format(polygon_area(sq)))
    print("  convex:", is_convex(sq))

    # 凹多边形（L 形）
    L = [Vec2(0, 0), Vec2(4, 0), Vec2(4, 1), Vec2(1, 1),
         Vec2(1, 4), Vec2(0, 4)]
    print("\n=== L-shape ===")
    print("  area:  {:.2f}".format(polygon_area(L)))
    print("  convex:", is_convex(L))

    print("\n=== Point to line distance ===")
    p = Vec2(2, 3)
    a = Vec2(0, 0)
    b = Vec2(5, 0)
    print("  point {} to line {},{}: {:.2f}".format(
        p, a, b, distance_point_to_line(p, a, b)))

    print("\n=== Vector operations ===")
    v1 = Vec2(3, 4)
    v2 = Vec2(1, 2)
    print("  v1 =", v1, "| v1 length = {:.2f}".format(v1.length()))
    print("  v1 + v2 =", v1 + v2)
    print("  v1 . v2 =", v1.dot(v2))
    print("  v1 x v2 =", v1.cross(v2))
```

### R7-32：简易文本摘要 (提取关键词)

**原始测试程序**

```python
STOP_WORDS = {"the", "a", "an", "is", "are", "was", "were", "in", "on",
              "at", "to", "for", "of", "and", "or", "but", "with", "by",
              "this", "that", "these", "those", "it", "its", "as", "be"}


def split_sentences(text):
    """按标点分句。"""
    sentences = []
    current = ""
    for ch in text:
        current += ch
        if ch in ".!?":
            s = current.strip()
            if s:
                sentences.append(s)
            current = ""
    if current.strip():
        sentences.append(current.strip())
    return sentences


def tokenize(text):
    """提取小写单词。"""
    words = []
    current = ""
    for ch in text.lower():
        if ch.isalpha():
            current += ch
        else:
            if current:
                words.append(current)
                current = ""
    if current:
        words.append(current)
    return words


def word_freq(words):
    counts = {}
    for w in words:
        if w in STOP_WORDS or len(w) < 3:
            continue
        counts[w] = counts.get(w, 0) + 1
    return counts


def score_sentence(sentence, freq, total):
    """句子得分 = 关键词频率之和 / sqrt(句子长度)。"""
    words = tokenize(sentence)
    if not words:
        return 0
    score = sum(freq.get(w, 0) / total for w in words if w not in STOP_WORDS)
    return score / (len(words) ** 0.5)


def summarize(text, n=3):
    sentences = split_sentences(text)
    if len(sentences) <= n:
        return sentences

    words = tokenize(text)
    freq = word_freq(words)
    total = sum(freq.values()) or 1

    scored = [(score_sentence(s, freq, total), i, s)
              for i, s in enumerate(sentences)]
    scored.sort(reverse=True)
    top = sorted(scored[:n], key=lambda x: x[1])
    return [s for _, _, s in top]


if __name__ == "__main__":
    article = (
        "Python is a popular programming language. "
        "It is known for its simple syntax and readability. "
        "Many developers use Python for web development. "
        "Python is also widely used in data science and machine learning. "
        "The language was created by Guido van Rossum in 1991. "
        "Python has a large and active community. "
        "Its extensive library ecosystem makes development faster. "
        "Python supports multiple programming paradigms. "
        "It is an interpreted language with dynamic typing."
    )

    print("=== Original ({} sentences) ===".format(len(split_sentences(article))))
    for i, s in enumerate(split_sentences(article), 1):
        print("  {}. {}".format(i, s))

    print("\n=== Top keywords ===")
    words = tokenize(article)
    freq = word_freq(words)
    top_words = sorted(freq.items(), key=lambda x: -x[1])[:5]
    for w, c in top_words:
        print("  {:<15} {}".format(w, c))

    print("\n=== Summary (3 sentences) ===")
    for s in summarize(article, 3):
        print("  -", s)
```
