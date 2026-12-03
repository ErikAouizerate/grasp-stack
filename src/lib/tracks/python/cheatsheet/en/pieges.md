# The traps

The list to reread the day before the test. Every line costs you a point.

## 1. Mutation vs return value

```python
xs.sort()       # None — xs is sorted
xs.reverse()    # None
xs.append(1)    # None
xs.extend(ys)   # None
xs.insert(0, 1) # None
xs.update(...)  # None (dict)
xs.add(1)       # None (set)
random.shuffle(xs)  # None
```

The only useful exceptions: `dict.pop`, `list.pop`, `set.pop`, `dict.setdefault`,
`list.copy` return a value.

`sorted(xs)` returns a new list, `list.sort()` sorts in place.
`reversed(xs)` returns an iterator, `list.reverse()` reverses in place.

## 2. Aliases, shallow copies, deep copies

```python
ys = xs            # alias
ys = xs[:]         # shallow copy
ys = copy.copy(xs) # shallow copy
ys = copy.deepcopy(xs)  # deep copy

[[0] * 2] * 2      # both rows are the SAME object
[[0] * 2 for _ in range(2)]   # two distinct lists

dict.fromkeys(keys, [])       # a single shared list
{k: [] for k in keys}         # one list per key
```

## 3. `+=` and `+` do not behave the same

```python
a = [1]; b = a
b += [2]     # in place: a is [1, 2]
b = b + [3]  # new list: a stays [1, 2]

s = "a"; t = s
t += "b"     # str is immutable: s stays "a"
```

## 4. Default values and scope

```python
def f(x, acc=[]):      # the list is created ONCE
    acc.append(x)
    return acc

def f(x, acc=None):    # correct
    acc = [] if acc is None else acc
```

```python
class C:
    items = []         # shared CLASS attribute

def outer():
    n = 0
    def inner():
        nonlocal n     # without nonlocal: UnboundLocalError
        n += 1
```

Late binding closures: `[lambda: i for i in range(3)]` gives three functions that
all return `2`. Freeze it with `lambda i=i: i`.

## 5. Truth, equality, identity

```python
bool("0")        # True
bool("False")    # True
bool([])         # False
[] == False      # False
None == False    # False
0 == False       # True
1 == True        # True
```

`is` is only for `None`, `True`, `False` and sentinels.
`==` compares values. `float("nan") != float("nan")`.

`and`/`or` return an operand: `x or 0` also replaces `""` and `[]`.

## 6. Bounds and iterables

```python
range(5)          # 0..4
xs[1:3]           # indices 1 and 2
range(5)[::-1]    # 4..0
zip([1, 2], ["a"])  # stops at the shortest
len(zip(a, b))    # TypeError: no len on an iterator
list(zip(*m))     # transpose
```

An out-of-range slice does not raise; an out-of-range index raises `IndexError`.

## 7. Rounding and division

```python
round(2.5)        # 2  (to even)
round(-2.5)       # -2
int(-3.7)         # -3 (truncation)
math.floor(-3.7)  # -4
-7 // 2           # -4
-7 % 3            # 2
7 % -3            # -2
4 / 2             # 2.0
0.1 + 0.2 == 0.3  # False
```

`Decimal("0.1") + Decimal("0.2") == Decimal("0.3")` is `True`.
`math.isclose` to compare floats.

## 8. Text

```python
"3" + 3          # TypeError
"3" * 3          # '333'
int("3.0")       # ValueError
" a b\n".rstrip()  # ' a b'
"a,b,,c".split(",")  # ['a','b','','c']
"  a  b  ".split()   # ['a','b']
"".split()       # []
"abc".find("z")  # -1
"abc".index("z") # ValueError
"abc".replace("", "-")  # '-a-b-c-'
```

`str` is immutable: `s.upper()` without reassignment changes nothing.
A `$` in a regex also matches before a final `\n`; `re.fullmatch` is strict.

## 9. Structures

```python
{} == set()      # False: {} is an empty DICT
{(1, 2): "x"}    # OK: hashable tuple
{[1, 2]: "x"}    # TypeError: unhashable list
d["absent"]      # KeyError
d.get("absent")  # None
d.setdefault("absent", [])  # inserts
len({1: "a", 1.0: "b"})     # 1
1 in {True: "x"}            # True
```

Mutating a dict while iterating over it raises `RuntimeError`.
`Counter("ab")["z"]` is `0` without inserting. `deque` does not support slicing.

## 10. Files and IO

```python
open("f").read()          # mode 'r', depends on the locale
open("f").read()          # 2nd call: ''
json.dumps({1: "a"})      # '{"1": "a"}'
csv.reader(f)             # every value is a str
datetime.strptime(s, fmt) # ValueError if the format does not match
```

`with` to close, explicit `encoding="utf-8"`, `newline=""` for CSV,
`rstrip("\r\n")` on the lines you read.

## 11. NumPy / pandas

```python
a[1:3]          # VIEW, not a copy
a[[1, 2]]       # copy
bool(np.array([1, 2]))  # ValueError: ambiguous truth value
np.std(xs)      # ddof=0, statistics.stdev: ddof=1
df.loc[0:2]     # inclusive
df.iloc[0:2]    # exclusive
df.astype(int)  # ValueError if NaN
```

`and`/`or` do not work on Series: use `&`/`|` with parentheses.
`df[df.a > 1]["b"] = 0` may write into a copy: `df.loc[mask, "b"] = 0`.

## 12. Exceptions

```python
try:
    ...
except ValueError:   # specific
    ...
except Exception:    # safety net
    ...
finally:             # always
    ...
```

A bare `except:` also catches `KeyboardInterrupt` and `SystemExit`.
`else` runs if no exception occurred; `finally` runs in every case.
A `return` in `finally` overrides the return value of the `try`.

## 13. What Python does not do

- no implicit conversion `"3" + 3`;
- no auto-vivification: `d["a"]["b"] = 1` fails if `d["a"]` is missing;
- no `switch` (use `match` 3.10+ or a dict of functions);
- no method overloading by argument type;
- no runtime types: annotations are decorative;
- no automatic copy on assignment, function call or return.

## 14. The test itself

- read the statement twice: inclusive/exclusive bounds, rounding, output order;
- test empty, one element, duplicates, negative values, zeros;
- check the exact output format (no extra text);
- submit a version that works before optimizing;
- do not let one question block you: partial credit counts.
