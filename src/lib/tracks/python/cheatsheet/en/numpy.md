# NumPy

Homogeneous n-dimensional arrays, vectorized computation in C. The rule: **no
Python loop over the elements**.

```python
import numpy as np
```

## Creating

```python
np.array([1, 2, 3])              # dtype int64
np.array([1, 2.5])               # float64 (promotion)
np.array([[1, 2], [3, 4]])       # (2, 2)
np.zeros((2, 3))                 # float64
np.ones(3)                       # float64
np.full((2, 2), 7)
np.empty((2, 2))                 # uninitialized
np.eye(3)                        # identity
np.arange(5)                     # [0 1 2 3 4]
np.arange(0, 1, 0.25)            # [0. 0.25 0.5 0.75]
np.linspace(0, 1, 5)             # 5 points, bounds INCLUSIVE
np.zeros_like(a)                 # same shape and dtype
```

`arange` excludes the end bound and accumulates floating-point errors;
`linspace` includes the bounds and spaces the values exactly. For evenly spaced
values, prefer `linspace`.

## Attributes

| Attribute | Meaning |
|---|---|
| `a.shape` | tuple of the dimensions |
| `a.ndim` | number of axes |
| `a.size` | total number of elements |
| `a.dtype` | type of the elements |
| `a.itemsize` | size of one element in bytes |
| `a.T` | transposed axes |
| `len(a)` | size of the first axis |

`np.zeros((2, 3)).shape` is `(2, 3)`, `size` is `6`, `len` is `2`.
A 1-D array has shape `(3,)` — the comma matters.

## Indexing

```python
a = np.array([[1, 2, 3], [4, 5, 6]])

a[0]          # array([1, 2, 3])  — row 0
a[0, 1]       # 2                  — row 0, column 1
a[:, 0]       # array([1, 4])      — column 0
a[0, :2]      # array([1, 2])
a[-1]         # last row
a[1, 1:]      # array([5, 6])
```

### Boolean and fancy

```python
a[a > 2]           # array([3, 4, 5, 6]) — 1-D, flattened
a[a % 2 == 0]      # even values
a[[0, 1]]          # rows at indices 0 and 1
a[[True, False]]   # mask on axis 0
a[np.isnan(a)] = 0 # assignment by mask
```

Boolean indexing and list indexing both return **copies**.

### Views and copies

```python
b = a[1:3]      # VIEW: modifying b modifies a
b = a[[1, 2]]   # COPY (fancy indexing)
b = a.copy()    # explicit copy
b = a.ravel()   # view when possible
b = a.flatten() # always a copy
```

This is a major difference from lists: basic slicing does not copy.

## Shapes and reshaping

```python
a.reshape(2, 3)
a.reshape(-1, 3)     # -1: dimension inferred
a.reshape(2, -1).shape
a.ravel()            # 1-D, view when possible
a.flatten()          # 1-D, copy
a.T                  # transpose
a[:, None]           # (n,) -> (n, 1)
a[None, :]           # (n,) -> (1, n)
```

`reshape` raises `ValueError` if the product of the dimensions does not match.
`-1` may appear only once.

## Broadcasting

Dimensions are compared **from the right**. A dimension of size 1 is stretched;
a missing dimension is added on the left.

| Operation | Result |
|---|---|
| `(3, 1) + (1, 4)` | `(3, 4)` |
| `(2, 3) + (3,)` | `(2, 3)` |
| `(2, 3) + (2,)` | **ValueError** |
| `(3,) + (1,)` | `(3,)` |
| `(4, 3) * (1, 3)` | `(4, 3)` |
| scalar `+ 1` | shape unchanged |

```python
a = np.arange(3).reshape(3, 1)     # (3, 1)
b = np.arange(4).reshape(1, 4)     # (1, 4)
(a + b).shape                      # (3, 4)
```

## Reductions and axes

```python
a.sum()            # scalar
a.sum(axis=0)      # one value per column -> shape (ncols,)
a.sum(axis=1)      # one value per row    -> shape (nrows,)
a.mean(axis=0)
a.max(axis=1)
a.argmax(axis=0)   # indices of the maxima per column
a.cumsum()         # cumulative sums
np.median(a), np.percentile(a, 90), np.std(a, ddof=1)
```

`axis=k` **removes** axis k from the result. `np.std` defaults to `ddof=0`
(population), unlike `statistics.stdev` (`ddof=1`).

## Operations

```python
a + b, a - b, a * b, a / b      # element-wise
a @ b                            # matrix product
np.dot(a, b)                     # same thing
a ** 2, np.sqrt(a)
a // 2, a % 2
a > 2                            # boolean array
a == b                           # element-wise
```

`*` is **never** the matrix product. Use `a @ b` / `np.dot` / `np.matmul`.

Comparing arrays returns an array: `if a == b:` raises `ValueError` when a has
several elements. Use `np.array_equal(a, b)` or `(a == b).all()`.

## NaN and infinities

```python
np.nan == np.nan          # False
np.isnan(np.nan)          # True
np.nanmean(a)             # ignores NaN
np.nansum(a), np.nanmax(a)
np.nan_to_num(a, nan=0.0)
a / 0                     # inf + RuntimeWarning
```

An array with several elements has no scalar truth value:
`bool(a)` raises `ValueError`. Use `a.any()`, `a.all()`, `a.size > 0`.

## Utilities

| Function | Effect |
|---|---|
| `np.where(cond, x, y)` | vectorized if |
| `np.clip(a, lo, hi)` | clamp |
| `np.unique(a, return_counts=True)` | values and frequencies |
| `np.argsort(a)` | sort indices |
| `np.sort(a)` | sorted copy |
| `np.concatenate([a, b])` | joins along an existing axis |
| `np.stack([a, b])` | adds a new axis |
| `np.vstack` / `np.hstack` | stacks / joins |
| `np.split(a, n)` | splits |
| `np.tile(a, n)` / `np.repeat(a, n)` | repeats the pattern / the elements |
| `np.cumsum`, `np.cumprod` | cumulative sums |
| `np.diff` | successive differences |
| `np.percentile`, `np.quantile` | quantiles |
| `np.meshgrid` | coordinate grids |

```python
np.where(a > 0, a, 0)
np.unique([3, 1, 3], return_counts=True)   # (array([1, 3]), array([1, 2]))
np.argsort([3, 1, 2])                      # array([1, 2, 0])
```

## Random

```python
rng = np.random.default_rng(42)     # modern generator
rng.random(5)                       # [0, 1)
rng.integers(0, 10, size=3)         # integers, end excluded
rng.normal(0, 1, size=(2, 3))
rng.choice([1, 2, 3], size=2, replace=False)
rng.shuffle(a)
```

Avoid the legacy global API `np.random.seed` / `np.random.rand`: `Generator`
is faster and shares no state.

## Input/output

```python
np.save("a.npy", a)          # NumPy binary
np.load("a.npy")
np.savetxt("a.csv", a, delimiter=",")
np.loadtxt("a.csv", delimiter=",")
np.genfromtxt("a.csv", delimiter=",", missing_values="-", filling_values=0)
```

`loadtxt` requires clean data; `genfromtxt` handles missing values.

## Pitfalls

- `np.array([1, 2]) * 2` repeats the values, it does not concatenate.
- `a[-1]` is the last **row** in 2-D, not a scalar.
- A slice is a view, not a copy.
- `float32` loses precision: exact comparisons fail.
- NumPy integer overflow is silent (`np.int8(127) + 1` → `-128`).
- `np.arange` with a float step can produce an unexpected length.
- `np.std` and `statistics.stdev` do not divide by the same n.
