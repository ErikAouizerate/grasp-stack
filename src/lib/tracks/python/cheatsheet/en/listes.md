# Lists and tuples

## `list` — ordered, mutable sequence

```python
xs = [3, 1, 2]
ys = list(range(3))          # [0, 1, 2]
zs = [x * x for x in xs]     # comprehension
xs[1:3] = [9]                # slice assignment
```

| Method | Effect | Returns |
|---|---|---|
| `append(x)` | adds at the end | `None` |
| `extend(iterable)` | adds each element | `None` |
| `insert(i, x)` | inserts at position i | `None` |
| `pop()` / `pop(i)` | removes and returns the last / at index i | the element |
| `remove(x)` | removes the first occurrence | `None` (`ValueError` if absent) |
| `index(x)` | position of the first occurrence | `int` (`ValueError` if absent) |
| `count(x)` | occurrences | `int` |
| `sort(key=, reverse=)` | sorts **in place** | `None` |
| `reverse()` | reverses in place | `None` |
| `copy()` | shallow copy | new list |
| `clear()` | empties | `None` |

Costs: `xs[i]` O(1), `append` O(1) amortized, `pop()` O(1), `in` O(n),
`insert(0, x)` and `pop(0)` O(n) because everything is shifted, `sort` O(n log n).
`del xs[i]`, `del xs[a:b]`, `xs.remove(x)` are O(n).

### All mutating methods return `None`

```python
xs = [3, 1, 2]
r = xs.sort()        # r is None, xs is [1, 2, 3]
y = xs.append(4)     # y is None
```

This is the number one source of bugs: `sorted(xs)` returns a **new** list,
`xs.sort()` sorts **in place** and returns `None`.

### Slicing: always a copy

```python
a = [1, 2, 3, 4]
b = a[1:3]     # [2, 3] — new list
c = a[:]       # shallow copy
d = a[::-1]    # reversed copy
a[1:3] = [9]   # [1, 9, 4]
a[1:1] = [8]   # [1, 8, 9, 4] — insertion
```

An out-of-range slice does not raise (`a[10:]` is `[]`), only plain indexing
raises `IndexError`.

## Reference, shallow copy, deep copy

```python
a = [1, [2]]
b = a            # ALIAS: same object
c = a[:]         # shallow copy
d = copy.deepcopy(a)  # deep copy
```

`a is b` is `True`, `a is c` is `False`, but `a[1] is c[1]` is `True`: a
shallow copy shares the inner objects.

```python
m = [[0] * 2] * 2     # 2 references to the SAME inner list
m[0][0] = 1           # m becomes [[1, 0], [1, 0]]
```

For a real matrix: `[[0] * 2 for _ in range(2)]`.

### `+=` is in place, `+` is not

```python
a = [1]
b = a
b += [2]     # in place (__iadd__): a is [1, 2]
b = b + [3]  # new list: a stays [1, 2]
```

## Sorting

```python
sorted(xs)                                  # new list
xs.sort(key=len, reverse=True)              # in place, stable
sorted(words, key=str.lower)
sorted(pairs, key=lambda p: (-p[1], p[0]))  # value desc, name asc
sorted(records, key=operator.itemgetter(1, 0))
```

Sorting is **stable**: on equal keys, the original order is preserved. Tuples
compare naturally, which allows multi-key sorts without a lambda in many cases.

Comparing incompatible types (`[1, "a"]`) raises `TypeError`. To impose an
order, normalize the key (`str`) or use `functools.cmp_to_key`.

## Iterating while modifying

```python
for x in xs:
    if x < 0:
        xs.remove(x)     # bug: elements are skipped
```

Iterate over a copy (`for x in xs[:]`) or build a new list
(`[x for x in xs if x >= 0]`). No `RuntimeError` is raised here, but the result
is wrong.

## `tuple` — immutable, hashable sequence

```python
t = (1, 2)        # tuple
t = 1, 2          # parentheses optional
t = (1,)          # trailing comma required for a single element
t[0]              # 1
a, b = t          # unpacking
```

Only methods: `count(x)` and `index(x)`. A tuple is hashable if all its elements
are: usable as a dict key or set element.

Uses: frozen record, table row, multiple return values from a function,
composite key, `namedtuple` for readability.

## Unpacking

```python
a, b = 1, 2
a, b = b, a                       # swap
first, *rest = [1, 2, 3]          # rest is [2, 3]
first, *middle, last = [1, 2, 3, 4]   # middle is [2, 3]
(a, b), c = (1, 2), 3             # nested
merged = [*xs, *ys]               # concatenation
d = {**d1, **d2}                  # dict merge
```

The star always collects a **list**, even when it is empty. In a function call,
`f(*args, **kwargs)` unpacks.

## Lists vs tuples vs range

| | `list` | `tuple` | `range` |
|---|---|---|---|
| Mutable | yes | no | no |
| Hashable | no | yes* | yes |
| Indexable | yes | yes | yes |
| Slicing | yes | yes | yes (returns a range) |
| Memory | heavier | light | 3 numbers |
| `in` | O(n) | O(n) | O(1) |

`range(n)` is lazy but knows its length and supports indexing.
`list(range(n))` is rarely needed: you can iterate over it directly.
