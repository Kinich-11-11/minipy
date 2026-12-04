# Round 5: original DeepSeek regression programs

Verbatim original three programs. No reduced iteration count or changed inputs.

### 061 · 示例 18: 手写神经网络 (前向传播 + 反向传播)

```python
def sigmoid(x):
    # Avoid overflow
    if x < -500:
        return 0.0
    if x > 500:
        return 1.0
    return 1.0 / (1.0 + 2.718281828459045 ** (-x))


def sigmoid_deriv(y):
    return y * (1.0 - y)


class NeuralNet:
    """Simple 3-layer network: input -> hidden -> output (sigmoid)."""

    def __init__(self, input_size, hidden_size, output_size, seed=1):
        self.input_size = input_size
        self.hidden_size = hidden_size
        self.output_size = output_size
        self._seed = seed

        self.w1 = self._rand_matrix(hidden_size, input_size)
        self.b1 = [[0.0] for _ in range(hidden_size)]
        self.w2 = self._rand_matrix(output_size, hidden_size)
        self.b2 = [[0.0] for _ in range(output_size)]

    def _rand(self):
        self._seed = (self._seed * 1103515245 + 12345) & 0x7FFFFFFF
        return (self._seed / float(0x7FFFFFFF)) - 0.5

    def _rand_matrix(self, rows, cols):
        return [[self._rand() for _ in range(cols)] for _ in range(rows)]

    @staticmethod
    def _matmul(M, v):
        return [sum(M[i][j] * v[j] for j in range(len(v))) for i in range(len(M))]

    def forward(self, x):
        # Input: column vector as list of numbers
        z1 = [self._matmul(self.w1, x)[i] + self.b1[i][0]
              for i in range(self.hidden_size)]
        h = [sigmoid(z) for z in z1]
        z2 = [self._matmul(self.w2, h)[i] + self.b2[i][0]
              for i in range(self.output_size)]
        o = [sigmoid(z) for z in z2]
        return x, h, o

    def train(self, x, y, epochs=1000, lr=0.5):
        for epoch in range(epochs):
            x, h, o = self.forward(x)

            # Output error
            d_o = [(o[i] - y[i]) * sigmoid_deriv(o[i])
                   for i in range(self.output_size)]
            # Hidden error
            d_h = [0.0] * self.hidden_size
            for j in range(self.hidden_size):
                s = sum(self.w2[i][j] * d_o[i] for i in range(self.output_size))
                d_h[j] = s * sigmoid_deriv(h[j])

            # Update weights
            for i in range(self.output_size):
                for j in range(self.hidden_size):
                    self.w2[i][j] -= lr * d_o[i] * h[j]
                self.b2[i][0] -= lr * d_o[i]
            for i in range(self.hidden_size):
                for j in range(self.input_size):
                    self.w1[i][j] -= lr * d_h[i] * x[j]
                self.b1[i][0] -= lr * d_h[i]

        return self.forward(x)[2]


if __name__ == "__main__":
    # Learn XOR
    data = [
        ([0, 0], [0]),
        ([0, 1], [1]),
        ([1, 0], [1]),
        ([1, 1], [0]),
    ]
    nn = NeuralNet(2, 4, 1, seed=7)
    for x, y in data:
        nn.train(x, y, epochs=3000, lr=1.5)
    print("XOR predictions:")
    for x, _ in data:
        out = nn.forward(x)[2][0]
        print("  {} -> {:.4f}".format(x, out))
```

### 062 · 示例 19: 遗传算法解 TSP (旅行商问题)

```python
def distance(a, b):
    dx = a[0] - b[0]
    dy = a[1] - b[1]
    return (dx * dx + dy * dy) ** 0.5


def tour_length(route, cities):
    total = 0.0
    for i in range(len(route)):
        total += distance(cities[route[i]], cities[route[(i + 1) % len(route)]])
    return total


class GeneticTSP:
    def __init__(self, cities, pop_size=50, seed=42):
        self.cities = cities
        self.n = len(cities)
        self.pop_size = pop_size
        self._seed = seed
        self.population = [self._random_tour() for _ in range(pop_size)]

    def _rand(self):
        self._seed = (self._seed * 1103515245 + 12345) & 0x7FFFFFFF
        return self._seed

    def _random_tour(self):
        tour = list(range(self.n))
        for i in range(self.n - 1, 0, -1):
            j = self._rand() % (i + 1)
            tour[i], tour[j] = tour[j], tour[i]
        return tour

    def _fitness(self, tour):
        return 1.0 / (1.0 + tour_length(tour, self.cities))

    def _selection(self):
        # Tournament selection k=3
        best = None
        best_fit = -1
        for _ in range(3):
            idx = self._rand() % self.pop_size
            tour = self.population[idx]
            fit = self._fitness(tour)
            if fit > best_fit:
                best_fit = fit
                best = tour
        return best[:]

    def _crossover(self, p1, p2):
        # Ordered crossover (OX)
        a = self._rand() % self.n
        b = self._rand() % self.n
        if a > b:
            a, b = b, a
        child = [None] * self.n
        for i in range(a, b + 1):
            child[i] = p1[i]
        p2_idx = 0
        for i in range(self.n):
            idx = (b + 1 + i) % self.n
            if child[idx] is None:
                while p2[p2_idx] in child:
                    p2_idx += 1
                child[idx] = p2[p2_idx]
                p2_idx += 1
        return child

    def _mutate(self, tour, rate=0.1):
        if (self._rand() % 1000) / 1000.0 < rate:
            i = self._rand() % self.n
            j = self._rand() % self.n
            tour[i], tour[j] = tour[j], tour[i]
        return tour

    def evolve(self, generations=200):
        best_tour = None
        best_len = float("inf")
        for gen in range(generations):
            new_pop = []
            # Elitism
            sorted_pop = sorted(self.population, key=lambda t: tour_length(t, self.cities))
            best_tour = sorted_pop[0][:]
            best_len = tour_length(best_tour, self.cities)
            new_pop.append(best_tour[:])
            while len(new_pop) < self.pop_size:
                p1 = self._selection()
                p2 = self._selection()
                child = self._crossover(p1, p2)
                child = self._mutate(child)
                new_pop.append(child)
            self.population = new_pop
        return best_tour, best_len


if __name__ == "__main__":
    cities = [
        (0, 0), (10, 0), (10, 10), (0, 10),
        (5, 5), (3, 8), (8, 3), (7, 9), (2, 2),
    ]
    ga = GeneticTSP(cities, pop_size=40, seed=42)
    best, length = ga.evolve(generations=300)
    print("Best tour:", best)
    print("Length: {:.4f}".format(length))
    print("Path coordinates:")
    for i in best:
        print("  ", cities[i])
```

### 084 · 示例 41: QR 分解 (Gram-Schmidt)

```python
def gram_schmidt(A):
    """QR decomposition of matrix A (m x n, m >= n). Returns (Q, R)."""
    m = len(A)
    n = len(A[0])
    Q = [[0.0] * n for _ in range(m)]
    R = [[0.0] * n for _ in range(n)]

    for j in range(n):
        # Start with A[:, j]
        v = [A[i][j] for i in range(m)]
        for k in range(j):
            # R[k][j] = Q[:, k] . A[:, j]
            dot = sum(Q[i][k] * A[i][j] for i in range(m))
            R[k][j] = dot
            # v -= dot * Q[:, k]
            for i in range(m):
                v[i] -= dot * Q[i][k]
        norm = sum(x * x for x in v) ** 0.5
        R[j][j] = norm
        if norm > 1e-15:
            for i in range(m):
                Q[i][j] = v[i] / norm
    return Q, R


def qr_eigenvalues(A, max_iter=500, tol=1e-10):
    """Estimate eigenvalues via QR iteration."""
    n = len(A)
    Ak = [row[:] for row in A]
    for _ in range(max_iter):
        Q, R = gram_schmidt(Ak)
        # Ak+1 = R * Q
        new_Ak = [[0.0] * n for _ in range(n)]
        for i in range(n):
            for j in range(n):
                new_Ak[i][j] = sum(R[i][k] * Q[k][j] for k in range(n))
        # Check convergence: off-diagonal sum
        off = 0.0
        for i in range(n):
            for j in range(n):
                if i != j:
                    off += abs(new_Ak[i][j])
        Ak = new_Ak
        if off < tol:
            break
    return [Ak[i][i] for i in range(n)]


def print_matrix(M, label=""):
    if label:
        print(label)
    for row in M:
        print("  ", ["{:9.4f}".format(v) for v in row])


if __name__ == "__main__":
    A = [
        [12.0, -51.0, 4.0],
        [6.0, 167.0, -68.0],
        [-4.0, 24.0, -41.0],
    ]
    print("A:")
    for row in A:
        print("  ", ["{:8.2f}".format(v) for v in row])

    Q, R = gram_schmidt(A)
    print_matrix(Q, "\nQ:")
    print_matrix(R, "\nR:")

    # Verify A = Q * R
    m, n = len(A), len(A[0])
    QR = [[sum(Q[i][k] * R[k][j] for k in range(n)) for j in range(n)]
          for i in range(m)]
    print_matrix(QR, "\nQ * R (should equal A):")

    # Eigenvalues via QR iteration
    print("\nEigenvalues of A:")
    eigs = qr_eigenvalues(A)
    for i, e in enumerate(sorted(eigs)):
        print("  lambda[{}] = {:.6f}".format(i, e))
    # Actual eigenvalues of this matrix: ~{156.4, 20.0, -38.4}
```
