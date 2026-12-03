# Comprehensions and iteration

## Comprehensions

```python
[x * x for x in xs]                    # map
[x for x in xs if x > 0]               # filter
[x if x > 0 else 0 for x in xs]        # if/else BEFORE the for
[x for row in rows for x in row]       # flatten (two for)
{x for x in xs}                        # set
{k: v for k, v in pairs}               # dict
{**a, **b}                             # dict merge
```

A comprehension has its **own scope**: the variable `x` does not exist afterwards.
It cannot contain a statement (`print`, assignment). For a side effect, a loop is
clearer.

```python
[x for x in xs if x > 0 else 0]    # SyntaxError: else not allowed in the filter
[x for x in xs if (x > 0 if cond else x < 0)]  # OK but unreadable → loop
```

## Generators

```python
g = (x * x for x in xs)     # generator expression, lazy
sum(x * x for x in xs)      # no parentheses needed in a call
next(g)                     # next value, StopIteration at the end
```

A generator is **single-use**: after `sum(g)`, `list(g)` is empty. It has no
`len`, no indexing. To reuse it, make it a list or a function that recreates it.

```python
def read_rows(lines):
    for line in lines:
        if line.strip():
            yield line.strip()
```

A generator holds one item in memory at a time: essential for large files.
`yield` suspends the function, `return` ends it.

## `zip`, `enumerate`, `map`, `filter`

```python
for i, value in enumerate(xs): ...          # index + value
for i, value in enumerate(xs, 1): ...       # index starting at 1
for a, b in zip(xs, ys): ...                # stops at the shortest
for i, (a, b) in enumerate(zip(xs, ys)): ...

dict(zip(keys, values))
list(zip(*matrix))                          # transpose
list(map(str, xs))
list(filter(None, xs))                      # keeps truthy values
```

`enumerate`, `zip`, `map`, `filter` return **iterators**: one pass only, no `len`.
To materialize everything: `list(...)`.

## Unpacking

```python
a, b = b, a
first, *rest = xs
head, *body, tail = xs
(a, b), c = (1, 2), 3
[*xs, *ys], {**d1, **d2}
print(*xs, sep=", ")
```

## `itertools`

| Function | Effect |
|---|---|
| `chain(a, b)` | joins end to end |
| `chain.from_iterable(rows)` | flattens a list of lists |
| `groupby(xs, key=...)` | groups **adjacent** items (sort first) |
| `combinations(xs, k)` | combinations, no order, no replacement |
| `permutations(xs, k)` | arrangements, order matters |
| `product(a, b, repeat=n)` | Cartesian product |
| `islice(it, start, stop, step)` | slices an iterator |
| `accumulate(xs, func)` | running totals (sum by default) |
| `pairwise(xs)` | consecutive pairs (3.10+) |
| `count(start, step)` | infinite counter |
| `repeat(x, n)` | repeats |
| `takewhile` / `dropwhile` | cuts on a predicate |
| `tee(it, n)` | duplicates an iterator |

```python
list(chain([1, 2], [3]))                  # [1, 2, 3]
list(combinations("abc", 2))              # [('a','b'), ('a','c'), ('b','c')]
list(permutations("abc", 2))              # 6 tuples
list(product("ab", repeat=2))             # 4 tuples
list(islice(range(10), 2, 5))             # [2, 3, 4]
list(accumulate([1, 2, 3]))               # [1, 3, 6]
list(accumulate([3, 1, 4], max))          # [3, 3, 4]
list(pairwise([1, 2, 3]))                 # [(1, 2), (2, 3)]
```

### `groupby` requires a sort

```python
sorted_rows = sorted(rows, key=lambda r: r[0])
for key, group in groupby(sorted_rows, key=lambda r: r[0]):
    ...
```

`groupby` splits **consecutive runs**: without sorting, the same key can appear
several times.

## `functools`

| Function | Effect |
|---|---|
| `lru_cache(maxsize=None)` | memoizes by arguments (hashable) |
| `cache` (3.9+) | shortcut for `lru_cache(maxsize=None)` |
| `reduce(f, xs, init)` | folds left to right |
| `partial(f, ...)` | freezes arguments |
| `wraps(f)` | preserves metadata in a decorator |
| `cmp_to_key(cmp)` | turns a comparator into a sort key |

```python
@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)

reduce(lambda a, b: a + b, [1, 2, 3], 0)   # 6
```

`reduce` without an initial value raises `TypeError` on an empty iterable.

## Sorting and filtering with keys

```python
sorted(words, key=len)
sorted(words, key=str.lower)
sorted(records, key=lambda r: (r["station"], -r["temp"]))
max(records, key=lambda r: r["temp"])
min(xs, key=abs, default=None)
sorted(d.items(), key=lambda kv: (-kv[1], kv[0]))
```

`key` is only used for comparison: the original items are returned. The sort is
stable.

## Predicates

```python
any(x > 0 for x in xs)      # short-circuits on the first True
all(x > 0 for x in xs)      # short-circuits on the first False
any([])                     # False
all([])                     # True
sum(1 for x in xs if pred)  # count the true ones
```

Avoid `any([...])` with a list: the generator stops at the first answer, the list
allocates everything.

## Loop idioms

```python
for i in range(len(xs)):          # avoid
for i, x in enumerate(xs): ...    # prefer

for x in xs:
    if not x:
        continue
    ...

for i in range(len(xs) - 1, -1, -1): ...   # reverse walk by index
for x in reversed(xs): ...                  # or reversed
```

`range(len(...))` is a signal: either you need the index (`enumerate`), or you can
iterate directly.
