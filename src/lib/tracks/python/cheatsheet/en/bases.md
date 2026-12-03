# Types, operators, truthiness

Everything a quiz charges you for: conversions, division, rounding,
comparisons and falsy values.

## The base types

| Type | Literal | Mutable | Hashable | Remember |
|---|---|---|---|---|
| `int` | `42`, `-7`, `1_000` | no | yes | arbitrary precision, no overflow |
| `float` | `3.14`, `1e-3`, `float("inf")` | no | yes | IEEE 754 binary, never exact for 0.1 |
| `complex` | `3 + 4j` | no | yes | `.real`, `.imag`, `abs(z)` = modulus |
| `bool` | `True`, `False` | no | yes | **subclass of `int`**: `True == 1` |
| `NoneType` | `None` | no | yes | singleton, test with `is None` |
| `str` | `"abc"` | no | yes | sequence of Unicode characters |
| `bytes` | `b"abc"` | no | yes | raw bytes, indexing → `int` |
| `bytearray` | `bytearray(b"ab")` | yes | no | like `bytes` but mutable |
| `list` | `[1, 2]` | yes | no | ordered sequence |
| `tuple` | `(1, 2)` | no | yes* | *if every element is |
| `dict` | `{"a": 1}` | yes | no | hashable keys, insertion order |
| `set` | `{1, 2}` | yes | no | uniqueness, `in` in O(1) |
| `frozenset` | `frozenset({1})` | no | yes | usable as a dict key |

`type(x)` gives the exact type, `isinstance(x, T)` accepts subclasses.
Since `bool` is a subclass of `int`, `isinstance(True, int)` is `True`.

## Numbers: the operators that trap you

| Expression | Result | Why |
|---|---|---|
| `7 / 2` | `3.5` | `/` **always** returns a float |
| `4 / 2` | `2.0` | even when the division comes out even |
| `7 // 2` | `3` | integer division = **floor** |
| `-7 // 2` | `-4` | the floor goes down, not toward zero |
| `7 % 3` | `1` | remainder, sign of the **divisor** |
| `-7 % 3` | `2` | `a % b == a - b * (a // b)` |
| `7 % -3` | `-2` | negative divisor → negative remainder |
| `2 ** 10` | `1024` | power, right-associative |
| `2 ** 3 ** 2` | `512` | `2 ** (3 ** 2)`, not `(2 ** 3) ** 2` |
| `-1 ** 2` | `-1` | power binds tighter than minus |
| `10 ** -1` | `0.1` | negative exponent → float |
| `7 // 0` | `ZeroDivisionError` | just like `/` |
| `divmod(7, 2)` | `(3, 1)` | quotient and remainder in one call |

Useful precedence rules: `**` > unary `-` > `* / // %` > `+ -` >
comparisons > `not` > `and` > `or`. When in doubt, parentheses.

Literals accept `_` as a separator (`1_000_000`), `0x`/`0o`/`0b`
for bases, and `int("ff", 16)` to parse with a base.

### Conversions

```python
int("42")          # 42
int(" 42 ")        # 42 (surrounding spaces are ignored)
int("3.7")         # ValueError: no implicit conversion
int(3.7)           # 3   — truncation toward zero
int(-3.7)          # -3  — always toward zero
float("3.7")       # 3.7
float("1e-3")      # 0.001
float("nan")       # nan
str(3.0)           # "3.0"
bool("False")      # True — any non-empty string is true
bool(0.0)          # False
```

## Rounding: three different behaviors

```python
round(2.5)     # 2   — nearest even (banker's rounding)
round(3.5)     # 4
round(-2.5)    # -2
round(1.2345, 2)  # 1.23
int(2.9)       # 2   — truncation toward zero
int(-2.9)      # -2
math.floor(-1.5)  # -2 — floor
math.ceil(-1.5)   # -1 — ceiling
```

For money or exact comparisons: `Decimal("0.1")`, never `float`.
To test float equality: `math.isclose(a, b)`, never `a == b`.

## Booleans and truthiness

Falsy (8 base values): `False`, `None`, `0`, `0.0`, `0j`, `""`, `[]`,
`()`, `{}`, `set()`, `range(0)`. **Everything else is truthy**, including
`"0"`, `"False"`, `[0]`, `(0,)` and `float("nan")`.

| Expression | Result | Trap |
|---|---|---|
| `bool("0")` | `True` | only `""` is falsy |
| `bool("False")` | `True` | it is not the boolean `False` |
| `[] == False` | `False` | `==` compares values, not truthiness |
| `None == False` | `False` | `None` only equals `None` |
| `True + True` | `2` | booleans are integers |
| `isinstance(True, int)` | `True` | `bool` inherits from `int` |
| `type(True) is int` | `False` | the exact type is `bool` |

`and` / `or` return an **operand**, not a boolean:

```python
0 or "défaut"      # 'défaut'
"a" and "b"        # 'b'
x = value or 0     # careful: also replaces 0, "", []
```

## Comparisons

```python
1 == 1.0           # True  — equality of values
1 is 1.0           # False — object identity
2 < 3 < 1          # False — chained comparison: (2<3) and (3<1)
1 in [1.0]         # True
```

`is` is only for singletons: `None`, `True`, `False`, and a few
sentinels (`Ellipsis`). On integers or strings, `is` depends on the
interpreter cache: it's a trap, not an optimization.

`float("nan")` is not equal to anything, not even itself: `math.isnan(x)`.
Tuples and lists compare element by element; comparing an `int` and
a `str` raises `TypeError` (Python 3).

## `min`, `max`, `sum`, `any`, `all`

```python
min([])                    # ValueError
min([], default=0)         # 0
max("bca")                 # 'c'  — character-by-character comparison
sum([])                    # 0
sum([[1], [2]], [])        # [1, 2] — flattens a list of lists
any([])                    # False
all([])                    # True  — no counterexample
min(xs, key=abs)           # the original element, not the key
```

`sum` accepts a start value: `sum(xs, 0)`. For floats, prefer
`math.fsum(xs)`, which compensates for rounding errors.

## The immutable objects trap

Immutable types are not modified in place: every operation returns a
new object. `s.upper()` without reassignment does nothing. On the other
hand `xs += [1]` on a list is an in-place mutation (`__iadd__`), whereas
`xs = xs + [1]` creates a new list.
