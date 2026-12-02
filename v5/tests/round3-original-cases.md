# Round 3: original DeepSeek regression programs

Verbatim source excerpts for IDs 81, 95 and 97. ID 81 is a non-regression check; IDs 95 and 97 are newly repaired full programs. Run with `deepseek-next.cjs`.

### 081 · 示例 38: 最大流 (Dinic 算法)

```python
class Dinic:
    def __init__(self, n):
        self.n = n
        self.graph = [[] for _ in range(n)]

    def add_edge(self, u, v, cap):
        self.graph[u].append([v, cap, len(self.graph[v])])
        self.graph[v].append([u, 0, len(self.graph[u]) - 1])

    def bfs(self, s, t):
        self.level = [-1] * self.n
        self.level[s] = 0
        queue = [s]
        head = 0
        while head < len(queue):
            u = queue[head]
            head += 1
            for v, cap, _ in self.graph[u]:
                if cap > 0 and self.level[v] < 0:
                    self.level[v] = self.level[u] + 1
                    queue.append(v)
        return self.level[t] >= 0

    def dfs(self, u, t, pushed):
        if u == t:
            return pushed
        while self.iter_idx[u] < len(self.graph[u]):
            edge = self.graph[u][self.iter_idx[u]]
            v, cap, rev = edge
            if cap > 0 and self.level[v] == self.level[u] + 1:
                d = self.dfs(v, t, min(pushed, cap))
                if d > 0:
                    edge[1] -= d
                    self.graph[v][rev][1] += d
                    return d
            self.iter_idx[u] += 1
        return 0

    def max_flow(self, s, t):
        flow = 0
        while self.bfs(s, t):
            self.iter_idx = [0] * self.n
            while True:
                pushed = self.dfs(s, t, float("inf"))
                if pushed == 0:
                    break
                flow += pushed
        return flow


if __name__ == "__main__":
    # Classic CLRS example
    n = 6
    s, t = 0, 5
    d = Dinic(n)
    edges = [
        (0, 1, 16), (0, 2, 13),
        (1, 2, 10), (1, 3, 12),
        (2, 1, 4), (2, 4, 14),
        (3, 2, 9), (3, 5, 20),
        (4, 3, 7), (4, 5, 4),
    ]
    for u, v, c in edges:
        d.add_edge(u, v, c)

    flow = d.max_flow(s, t)
    print("Max flow from {} to {}: {}".format(s, t, flow))
    print("\nResidual capacities (u -> v: cap):")
    for u in range(n):
        for v, cap, _ in d.graph[u]:
            if cap > 0:
                print("  {} -> {}: {}".format(u, v, cap))
```

### 095 · 示例 7: 手写 groupby / zip_longest / chunked (itertools 风格)

```python
def groupby(iterable, key_func):
    """Group sorted iterable by key. Yields (key, [items])."""
    result_key = None
    group = []
    for item in iterable:
        k = key_func(item)
        if k != result_key and group:
            yield result_key, group
            group = []
        result_key = k
        group.append(item)
    if group:
        yield result_key, group


def zip_longest(*iterables, fillvalue=None):
    """Zip until longest, pad with fillvalue."""
    iterators = [iter(it) for it in iterables]
    active = [True] * len(iterators)
    while True:
        values = []
        for i, it in enumerate(iterators):
            if active[i]:
                try:
                    values.append(next(it))
                except StopIteration:
                    active[i] = False
                    values.append(fillvalue)
            else:
                values.append(fillvalue)
        if not any(active):
            return
        yield tuple(values)


def chunked(iterable, size):
    """Yield lists of `size` items."""
    chunk = []
    for x in iterable:
        chunk.append(x)
        if len(chunk) == size:
            yield chunk
            chunk = []
    if chunk:
        yield chunk


def pairwise(iterable):
    """Yield (a, b), (b, c), ..."""
    it = iter(iterable)
    try:
        prev = next(it)
    except StopIteration:
        return
    for curr in it:
        yield (prev, curr)
        prev = curr


def accumulate(iterable, func=None):
    """Running accumulation."""
    if func is None:
        func = lambda a, b: a + b
    it = iter(iterable)
    try:
        total = next(it)
    except StopIteration:
        return
    yield total
    for x in it:
        total = func(total, x)
        yield total


if __name__ == "__main__":
    data = [
        {"dept": "eng", "name": "Alice", "salary": 100},
        {"dept": "eng", "name": "Bob", "salary": 120},
        {"dept": "sale", "name": "Carol", "salary": 90},
        {"dept": "sale", "name": "Dave", "salary": 95},
        {"dept": "sale", "name": "Eve", "salary": 85},
        {"dept": "mkt", "name": "Frank", "salary": 110},
    ]
    print("=== groupby dept ===")
    for dept, items in groupby(data, key_func=lambda x: x["dept"]):
        total = sum(i["salary"] for i in items)
        print("  {}: {} people, total salary = {}".format(
            dept, len(items), total))

    print("\n=== zip_longest ===")
    a = [1, 2, 3, 4]
    b = ["x", "y"]
    print("  ", list(zip_longest(a, b, fillvalue="-")))

    print("\n=== chunked ===")
    for c in chunked(range(10), 3):
        print("  ", c)

    print("\n=== pairwise ===")
    print("  ", list(pairwise([1, 2, 3, 4, 5])))

    print("\n=== accumulate ===")
    print("  sums:   ", list(accumulate([1, 2, 3, 4, 5])))
    print("  prods:  ", list(accumulate([1, 2, 3, 4, 5], lambda a, b: a * b)))
    print("  maxes:  ", list(accumulate([3, 1, 4, 1, 5, 9, 2, 6],
                                        lambda a, b: a if a > b else b)))
```

### 097 · 示例 9: 手写迭代协议 (支持 for-in 的自定义对象)

```python
class Range:
    """A custom range supporting iteration, len, indexing, and containment."""

    def __init__(self, start, stop=None, step=1):
        if stop is None:
            start, stop = 0, start
        if step == 0:
            raise ValueError("step cannot be 0")
        self.start = start
        self.stop = stop
        self.step = step

    def __iter__(self):
        current = self.start
        if self.step > 0:
            while current < self.stop:
                yield current
                current += self.step
        else:
            while current > self.stop:
                yield current
                current += self.step

    def __len__(self):
        if self.step > 0:
            n = (self.stop - self.start + self.step - 1) // self.step
        else:
            n = (self.start - self.stop - self.step - 1) // (-self.step)
        return max(0, n)

    def __getitem__(self, idx):
        if idx < 0:
            idx += len(self)
        if not (0 <= idx < len(self)):
            raise IndexError("range object index out of range")
        return self.start + idx * self.step

    def __contains__(self, value):
        if self.step > 0:
            in_range = self.start <= value < self.stop
        else:
            in_range = self.stop < value <= self.start
        if not in_range:
            return False
        return (value - self.start) % self.step == 0

    def __repr__(self):
        return "Range({}, {}, {})".format(self.start, self.stop, self.step)


class LinkedList:
    """Singly linked list supporting iteration, len, indexing."""

    def __init__(self):
        self._head = None
        self._size = 0

    def append(self, value):
        node = [value, None]
        if self._head is None:
            self._head = node
        else:
            cur = self._head
            while cur[1] is not None:
                cur = cur[1]
            cur[1] = node
        self._size += 1
        return self

    def __iter__(self):
        cur = self._head
        while cur is not None:
            yield cur[0]
            cur = cur[1]

    def __len__(self):
        return self._size

    def __getitem__(self, idx):
        if idx < 0:
            idx += self._size
        if not (0 <= idx < self._size):
            raise IndexError
        cur = self._head
        for _ in range(idx):
            cur = cur[1]
        return cur[0]

    def __contains__(self, value):
        for v in self:
            if v == value:
                return True
        return False

    def __repr__(self):
        return "LinkedList({})".format(list(self))


if __name__ == "__main__":
    print("=== Custom Range ===")
    r = Range(1, 10, 2)
    print("  repr:", r)
    print("  list:", list(r))
    print("  len:", len(r))
    print("  r[0]:", r[0], "r[-1]:", r[-1])
    print("  5 in r:", 5 in r, "| 4 in r:", 4 in r)

    print("\n  Descending:")
    rd = Range(10, 0, -3)
    print("  list:", list(rd))
    print("  len:", len(rd))
    print("  7 in rd:", 7 in rd)

    print("\n=== LinkedList ===")
    ll = LinkedList()
    for x in [10, 20, 30, 40]:
        ll.append(x)
    print("  repr:", ll)
    print("  len:", len(ll))
    print("  ll[1]:", ll[1], "| ll[-1]:", ll[-1])
    print("  30 in ll:", 30 in ll, "| 99 in ll:", 99 in ll)
    print("  Iteration:")
    for x in ll:
        print("    value =", x)
```
