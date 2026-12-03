# Algorithmic stdlib

The modules that save you the ten minutes you are missing.

## `bisect` — binary search

```python
from bisect import bisect_left, bisect_right, insort

xs = [1, 3, 5, 7]

bisect_left(xs, 5)    # 1  — before the equal values
bisect_right(xs, 5)   # 2  — after the equal values
bisect_left(xs, 4)    # 2  — insertion position
insort(xs, 4)         # inserts keeping order (O(n), but no sort)
```

O(log n) for the search, O(n) for `insort` (shifting).
On a sorted list, this is the go-to for "number of elements ≤ x":

```python
count_le = bisect_right(xs, x)
count_lt = bisect_left(xs, x)
```

## `heapq` — priority queue

```python
import heapq

h = []
heapq.heappush(h, 5)
heapq.heappush(h, 1)
heapq.heappop(h)          # 1 — the smallest

heapq.heapify(xs)         # turns a list into a heap, O(n)
heapq.nlargest(3, xs)     # the 3 largest
heapq.nsmallest(3, xs)    # the 3 smallest
```

`heapq` is a **min**-heap only. For a max-heap, push the opposite
(`-x`) or a tuple `(-priority, value)`. Never sort a heap or index into it:
all the logic goes through `heappush`/`heappop`.

```python
# top-k on a stream
h = []
for x in xs:
    heapq.heappush(h, x)
    if len(h) > k:
        heapq.heappop(h)
```

## `math`

| Function | Effect |
|---|---|
| `floor(x)` / `ceil(x)` | floor / ceiling (negatives included) |
| `trunc(x)` | truncates toward zero |
| `isclose(a, b)` | equality within a tolerance |
| `isnan(x)` / `isinf(x)` | tests |
| `sqrt(x)` / `pow` | square root, power |
| `log`, `log2`, `log10`, `exp` | logarithms, exponential |
| `gcd(a, b)`, `lcm` | GCD, LCM |
| `prod(xs)`, `fsum(xs)` | product, compensated sum |
| `comb(n, k)`, `perm(n, k)` | combinations, permutations |
| `hypot(x, y)` | Euclidean norm |
| `inf`, `nan`, `pi`, `e` | constants |

`hypot` avoids the intermediate overflows of `sqrt(x**2 + y**2)`.
`math.fsum` is exact by construction; since Python 3.12, `sum` also uses
compensated summation for floats, but `fsum` remains the explicit choice.

## `statistics`

```python
statistics.mean(xs)        # mean
statistics.median(xs)      # median (mean of the two middle ones if even)
statistics.median_low(xs)  # smaller of the two
statistics.median_high(xs) # larger of the two
statistics.mode(xs)        # most frequent value
statistics.multimode(xs)   # all the modes
statistics.pstdev(xs)      # population standard deviation (divides by n)
statistics.stdev(xs)       # sample standard deviation (divides by n-1)
statistics.quantiles(xs, n=4)  # quartiles
```

An empty iterable raises `StatisticsError`. `median` sorts internally, without
modifying the list.

## `random`

```python
random.seed(42)            # reproducibility
random.random()            # [0, 1)
random.uniform(0, 10)      # float
random.randint(1, 6)       # integer, bounds INCLUDED
random.randrange(1, 6)     # end bound EXCLUDED
random.choice(xs)          # one element (IndexError if empty)
random.choices(xs, k=3)    # with replacement
random.sample(xs, 3)       # without replacement (ValueError if too large)
random.shuffle(xs)         # in place, returns None
```

For reproducible code, prefer `random.Random(seed)` to the global seed,
or on the NumPy side `np.random.default_rng(seed)`.

## `time`

```python
import time

start = time.perf_counter()
...
elapsed = time.perf_counter() - start   # seconds, high resolution
time.sleep(0.5)
```

`perf_counter` is monotonic: it is the right stopwatch. `time.time()` gives a
wall-clock timestamp, which can go backwards (NTP).

## `decimal` and `fractions`

```python
from decimal import Decimal
Decimal("0.1") + Decimal("0.2") == Decimal("0.3")   # True

from fractions import Fraction
Fraction(1, 3) * 3 == 1                              # True
```

`Decimal` for money and regulatory rounding (with a precision
context), `Fraction` for rational exactness. Never build a
`Decimal` from a float (`Decimal(0.1)` propagates the binary error).

## `copy`

```python
import copy

copy.copy(x)        # shallow copy
copy.deepcopy(x)    # deep, recursive copy
```

`deepcopy` handles cycles. Slower, so keep it for nested structures.

## `sys` and `os`

| Use | Code |
|---|---|
| Read stdin | `sys.stdin.read().split()` |
| Read the lines | `[line.rstrip("\r\n") for line in sys.stdin]` |
| Arguments | `sys.argv[1:]` |
| Output | `print(..., file=sys.stderr)` |
| Exit | `sys.exit(1)` |
| Max size | `sys.maxsize` |
| Env vars | `os.environ.get("HOME")` |

```python
import sys

data = sys.stdin.read().split()
n = int(data[0])
rows = data[1:1 + n]
```

Always handle `\r\n` and empty lines: it is the most common cause of failure
on an online judge.

## The 6 go-to moves

| Need | Tool |
|---|---|
| search in a sorted list | `bisect` |
| top-k, priority | `heapq` |
| counting, top-k | `Counter` |
| sliding window | `deque(maxlen=...)` |
| running totals, pairs | `itertools.accumulate`, `pairwise` |
| memoization | `functools.lru_cache` |
