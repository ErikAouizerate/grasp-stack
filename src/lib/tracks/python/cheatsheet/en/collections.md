# collections

Four classes that replace whole loops, plus two bonus ones.

## `Counter` — counting without writing a loop

```python
from collections import Counter

Counter("abca")                  # Counter({'a': 2, 'b': 1, 'c': 1})
Counter(words)                   # from an iterable
Counter({"a": 2, "b": 1})        # from a dict of counts
Counter(a=2, b=1)                # keyword arguments
Counter()                        # empty
```

| Operation | Result |
|---|---|
| `c[k]` | count, **0 if absent** (no KeyError) |
| `k in c` | `True` only if the key has been seen |
| `c.most_common(n)` | list of `(element, count)`, descending |
| `c.update(x)` | **adds** the counts |
| `c.subtract(x)` | subtracts, may leave negative counts |
| `c.elements()` | iterator that repeats each element |
| `c.total()` (3.10+) | sum of the counts |
| `c1 + c2` | sum of the counts |
| `c1 - c2` | difference, **drops** counts ≤ 0 |
| `c1 & c2` | **minimum** of the counts |
| `c1 \| c2` | **maximum** of the counts |

A `Counter` is a `dict` subclass: `dict(c)` gives back a plain dict,
`len(c)` counts distinct keys (not occurrences).

```python
Counter("aab") == Counter("aba")     # True: multiset
Counter("aab") - Counter("abb")      # Counter({'a': 1}) — b dropped
Counter("aab").subtract("abb")       # Counter({'a': 1, 'b': -1})
list(Counter("aab").elements())      # ['a', 'a', 'b']
```

**Trap**: with equal counts, `most_common()` does not guarantee the order. For a
stable tie-break:
`sorted(c.items(), key=lambda kv: (-kv[1], kv[0]))`.

Uses: frequencies, top-k, anagrams (`Counter(a) == Counter(b)`),
multiset difference, joins by counting.

## `defaultdict` — never a `KeyError` again

```python
from collections import defaultdict

g = defaultdict(list)       # g["absent"] -> []   (and inserts the key)
n = defaultdict(int)        # n["absent"] -> 0
s = defaultdict(set)        # s["absent"] -> set()
w = defaultdict(lambda: deque(maxlen=5))  # any factory
```

The constructor takes a **factory with no arguments**, called on every access
to a missing key. That is what makes `g[k].append(v)` and `n[k] += 1` usable
without a prior check.

| Access | Behavior |
|---|---|
| `d[k]` missing | **creates** the entry with the default |
| `d.get(k)` missing | returns `None`, inserts nothing, **does not call** the factory |
| `k in d` | `False` until `d[k]` has been read |
| `dict(d)` | plain dict, no factory |
| `defaultdict(None)` | behaves like a normal dict (`KeyError`) |

**Trap**: `if d[k] == []:` inside a read loop creates every key.
Use `k in d` or `d.get(k)`.

Import-free equivalent: `d.setdefault(k, []).append(v)`.

## `deque` — double-ended queue in O(1)

```python
from collections import deque

dq = deque([1, 2, 3])
dq = deque(maxlen=3)      # bounded history
```

| Method | Effect |
|---|---|
| `append(x)` / `appendleft(x)` | adds on the right / on the left |
| `pop()` / `popleft()` | removes on the right / on the left |
| `extend(iterable)` / `extendleft(iterable)` | `extendleft` **reverses** the order |
| `rotate(n)` | shifts n steps right (`-1` = left) |
| `maxlen` | attribute; past it, the item on the opposite end is dropped |
| `count`, `index`, `remove`, `clear`, `insert` | like a list |

```python
dq = deque([1, 2, 3], maxlen=3)
dq.append(4)        # deque([2, 3, 4])
dq.appendleft(0)    # deque([0, 2, 3])
dq.rotate(1)        # deque([3, 0, 2])
```

Key difference from `list`: `append`/`pop` are O(1) at **both** ends.
On the other hand there is no slicing (`dq[1:3]` raises `TypeError`) and
indexing in the middle is O(n): convert to `list` for a slice.

Uses: FIFO queue (BFS), stack, sliding window, bounded history.

```python
# sliding window
window = deque(maxlen=3)
for x in xs:
    window.append(x)
    print(sum(window) / len(window))
```

## `namedtuple` — a tuple with field names

```python
from collections import namedtuple

Point = namedtuple("Point", "x y")
Point = namedtuple("Point", ["x", "y"])
Point = namedtuple("Point", "x y", defaults=[0, 0])

p = Point(1, 2)
p.x, p[0]          # 1, 1
p._asdict()        # {'x': 1, 'y': 2}
p._replace(x=9)    # Point(x=9, y=2) — NEW instance
```

It is a real tuple: immutable, hashable (so usable as a dict key), unpackable, and
lighter than a class. Typed alternative:
`class Point(NamedTuple): x: int; y: int` (`typing` module).

**Traps**: field names cannot start with `_` or be keywords; `_asdict` and
`_replace` are methods, not attributes; for logic or mutable defaults, prefer
`@dataclass`.

## Bonus

- **`OrderedDict`**: no longer worth it now that `dict` keeps order (3.7),
  except for `move_to_end(k)` and `popitem(last=False)`.
- **`ChainMap`**: read view over several dicts (default config + local
  override), without copying. Writes go to the first mapping.

## Which one to choose

| Need | Choice |
|---|---|
| count occurrences, top-k | `Counter` |
| group by key | `defaultdict(list)` or `setdefault` |
| FIFO queue, sliding window, bounded history | `deque` |
| named immutable record | `namedtuple` or `dataclass(frozen=True)` |
| layered config | `ChainMap` |
