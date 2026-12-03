# Functions and classes

## Function signature

```python
def f(a, b=1, *args, c, d=2, **kwargs): ...
```

Imposed order: positional, `*args`, keyword-only, `**kwargs`.

| Element | Meaning |
|---|---|
| `a` | positional or keyword |
| `a=1` | default value |
| `*args` | tuple of extra positionals |
| bare `*` | start of keyword-only |
| `c` after `*` | must be passed by keyword |
| `**kwargs` | dict of extra keywords |
| `/` | end of positional-only (3.8+) |

```python
def f(a, /, b, *, c):
    ...
f(1, 2, c=3)     # OK
f(1, b=2, c=3)   # OK
f(a=1, b=2, c=3) # TypeError: a is positional-only
f(1, 2, 3)       # TypeError: c is keyword-only
```

Calling: `f(*xs, **d)` unpacks a sequence and a dict. A conflict
(positional then keyword for the same parameter) raises `TypeError`.

## The mutable default trap

```python
def f(x, acc=[]):        # DANGER
    acc.append(x)
    return acc

f(1)   # [1]
f(2)   # [1, 2]  ← the same list
```

The default value is evaluated **once**, at definition time. For a mutable
object, use `None` as a sentinel:

```python
def f(x, acc=None):
    acc = [] if acc is None else acc
    acc.append(x)
    return acc
```

Same trap for class attributes (`class C: items = []`) and
`dict.fromkeys(keys, [])`.

## Scope and closures

Resolution order **LEGB**: Local, Enclosing, Global, Builtin.

```python
def outer():
    n = 0
    def inner():
        nonlocal n
        n += 1
        return n
    return inner
```

- `nonlocal` rebinds a variable of the enclosing function;
- `global` rebinds a module variable;
- without a declaration, an assignment creates a **local** variable (and reading
  the global of the same name before the assignment raises `UnboundLocalError`).

### Late binding closures

```python
funcs = [lambda: i for i in range(3)]
[f() for f in funcs]        # [2, 2, 2]
```

The closure captures the **variable**, not its value. To freeze it:
`lambda i=i: i`.

## Lambda

A single expression, no statement: no `return`, no assignment, no block `if`.
Useful as a short sort key; beyond that, a named `def` is more readable.

```python
sorted(xs, key=lambda x: (x[1], x[0]))
```

## Decorators

```python
from functools import wraps

def logged(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        return fn(*args, **kwargs)
    return wrapper

@logged
def f(): ...
```

`@deco` is equivalent to `f = deco(f)`, applied **once** at definition time.
`@wraps` preserves `__name__`, `__doc__` and the signature.

Useful stdlib decorators: `@property`, `@staticmethod`, `@classmethod`,
`@lru_cache`, `@dataclass`, `@functools.cached_property`.

## Classes

```python
class Station:
    kind = "obs"                  # CLASS attribute, shared

    def __init__(self, name):
        self.name = name          # INSTANCE attribute
        self._cache = None        # "private" convention

    def label(self):
        return self.name.upper()

    @staticmethod
    def valid(name):
        return bool(name)

    @classmethod
    def from_row(cls, row):
        return cls(row[0])
```

- `self` is not a keyword, only a convention;
- `__init__` must return `None`;
- an instance attribute shadows the class attribute of the same name;
- `@staticmethod`: no implicit argument; `@classmethod`: receives `cls`;
- `isinstance(x, C)` accepts subclasses, `type(x) is C` does not.

### Properties

```python
class Rect:
    def __init__(self, w, h):
        self.w, self.h = w, h

    @property
    def area(self):
        return self.w * self.h

    @area.setter
    def area(self, value):
        self.w = value / self.h
```

`obj.area` runs the method without parentheses; assignment goes through the
setter, otherwise `AttributeError`.

### Special methods

| Method | Trigger |
|---|---|
| `__init__` | construction |
| `__repr__` | `repr(obj)`, console, debugging |
| `__str__` | `print(obj)`, `str(obj)` |
| `__eq__` | `==`; defining `__eq__` sets `__hash__` to `None` |
| `__hash__` | `hash(obj)`, set, dict |
| `__len__` | `len(obj)` |
| `__getitem__` | `obj[i]` |
| `__iter__` | iteration |
| `__call__` | `obj()` |
| `__enter__` / `__exit__` | `with obj:` |
| `__lt__`, `__le__`, ... | comparisons |

An object without `__eq__` compares by identity; in a set, it stays hashable
by `id`. Defining `__eq__` without `__hash__` makes it unhashable.

## `dataclass`

```python
from dataclasses import dataclass, field

@dataclass
class Point:
    x: int
    y: int = 0
    tags: list = field(default_factory=list)

@dataclass(frozen=True)
class Config:
    name: str
```

Generates `__init__`, `__repr__` and `__eq__`. Useful options:

| Option | Effect |
|---|---|
| `frozen=True` | immutable, hashable |
| `order=True` | comparisons `<`, `<=`, ... |
| `eq=False` | no generated equality |
| `slots=True` | `__slots__`, less memory |
| `field(default_factory=list)` | mutable default |
| `field(repr=False)` | hides a field |

Direct mutable defaults (`x: list = []`) raise `ValueError` since
Python 3.11. `asdict(obj)` converts to a dict (recursively over dataclasses).

## Inheritance and MRO

```python
class A:
    def hello(self):
        return "A"

class B(A):
    def hello(self):
        return "B" + super().hello()
```

`super()` follows the **MRO** (C3 algorithm): the current class, then the
parents left to right, then `object`. `B().hello()` returns `"BA"`.

Avoid multiple inheritance when composition is enough. For interfaces,
`abc.ABC` + `@abstractmethod` force an implementation.

## What you must be able to recite

- arguments: order, `*args`/`**kwargs`, keyword-only, mutable defaults;
- scope: LEGB, `global`, `nonlocal`, late binding closures;
- decorators: `f = deco(f)`, `wraps`;
- classes: class vs instance attributes, `property`, `classmethod`;
- dataclass: code generation, `frozen`, `default_factory`;
- dunders: `__eq__`/`__hash__`, `__repr__`/`__str__`, `__len__`, `__enter__`.
