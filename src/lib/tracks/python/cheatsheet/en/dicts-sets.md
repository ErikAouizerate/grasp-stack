# Dicts and sets

## `dict` — hash table with hashable keys

```python
d = {"a": 1, "b": 2}
d = dict(a=1, b=2)                 # keys = identifiers
d = dict(zip(keys, values))
d = dict([("a", 1), ("b", 2)])
d = {k: v for k, v in pairs}
```

Since Python 3.7, insertion order is guaranteed and part of the
specification: `list(d)` gives the keys in that order.

| Method | Effect |
|---|---|
| `d[k]` | value, **KeyError** if missing |
| `d.get(k)` / `d.get(k, default)` | value or `None` / default, **without inserting** |
| `d.setdefault(k, default)` | value, **inserts** the default if missing |
| `d.pop(k)` / `d.pop(k, default)` | removes and returns |
| `d.popitem()` | removes and returns the last pair (LIFO) |
| `d.update(other)` | merges, overwrites, returns `None` |
| `d.keys()` / `.values()` / `.items()` | dynamic views |
| `d.copy()` | shallow copy |
| `d.clear()` | empties |
| `d1 \| d2` (3.9+) | new merged dict |
| `d1 \|= d2` | in-place merge |
| `del d[k]` | removes, `KeyError` if missing |

### Two ways to count and group

```python
# with setdefault
groups = {}
for key, value in rows:
    groups.setdefault(key, []).append(value)

# with a defaultdict, more readable when grouping a lot
from collections import defaultdict
groups = defaultdict(list)
for key, value in rows:
    groups[key].append(value)
```

`setdefault` is the equivalent without an import. `d.get(k, 0) + 1` to count.

### Views and mutations

`d.keys()`, `d.values()` and `d.items()` are **views**: they reflect
mutations and are not indexable (`list(d.values())[0]` otherwise). Key and
item views are set-like:

```python
d.keys() & {"a", "b"}     # intersection
d.items() - other.items()  # pairs present only here
```

### Modifying during iteration

```python
for k in d:
    del d[k]       # RuntimeError: dictionary changed size during iteration
```

Iterate over `list(d)` or build a new dict:
`{k: v for k, v in d.items() if v >= 0}`.

## Hashability

A key must be **hashable**: `int`, `float`, `str`, `tuple`, `frozenset`,
`bool`, `None`, objects with `__hash__`. No `list`, `dict`, `set`.

```python
{1: "a", 1.0: "b"}   # a single key: 1 == 1.0 and hash(1) == hash(1.0)
{True: "x"}[1]       # 'x' : True == 1
{[1, 2]: "x"}        # TypeError: unhashable type: 'list'
{(1, 2): "x"}        # OK
```

The hash of `str` is **randomized** on every run (unless
`PYTHONHASHSEED` is fixed): never persist a `hash()` as an identifier.

## `set` — unordered collection of unique elements

```python
s = {1, 2, 3}      # set literal
s = set(xs)        # from an iterable
s = set()          # EMPTY set — {} is an empty dict
```

| Operation | Effect |
|---|---|
| `s.add(x)` | adds |
| `s.remove(x)` | removes, **KeyError** if missing |
| `s.discard(x)` | removes, silent if missing |
| `s.pop()` | removes and returns an **arbitrary** element |
| `s.clear()` | empties |
| `s.update(other)` | adds all elements |
| `a \| b` / `a.union(b)` | union |
| `a & b` / `a.intersection(b)` | intersection |
| `a - b` / `a.difference(b)` | difference |
| `a ^ b` / `a.symmetric_difference(b)` | present in only one |
| `a <= b` / `a < b` | subset / proper subset |
| `a.isdisjoint(b)` | no common element |

The `_update` versions (`intersection_update`, `difference_update`,
`symmetric_difference_update`) modify in place and return `None`.

```python
{1, 2} | [3]        # TypeError: needs a set
s.update([3])       # OK
set("hello")        # {'h', 'e', 'l', 'o'} — 4 elements
{1, 2, 3} & {2, 3, 4}   # {2, 3}
```

`in` on a set is O(1) on average: it is **the** structure for testing
membership and deduplicating.

## Deduplicating while keeping order

```python
list(dict.fromkeys(xs))   # appearance order preserved
list(set(xs))             # order lost
```

`dict.fromkeys` uses the elements as keys: they must be hashable.

## `frozenset`

Immutable, hashable version of `set`: usable as a dict key or as an
element of another set. Every set operation exists, except the
mutations.

## Choosing the structure

| Need | Structure |
|---|---|
| associate key → value | `dict` |
| count | `Counter` |
| group by key | `defaultdict(list)` |
| uniqueness, fast membership | `set` |
| composite key | `tuple` |
| immutable set as a key | `frozenset` |
| guaranteed order + `move_to_end` | `collections.OrderedDict` |

## Order and equality

```python
{"a": 1, "b": 2} == {"b": 2, "a": 1}   # True — order does not matter
list({"b": 2, "a": 1})                 # ['b', 'a'] — insertion order remains
```

An empty dict `{}` and an empty set `set()` are two different things.
`bool({})` and `bool(set())` are `False`.
