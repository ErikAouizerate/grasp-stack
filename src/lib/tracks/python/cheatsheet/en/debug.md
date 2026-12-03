# Debugging

Debugging means **reading** what Python says first, and only then reaching for tools. In a test
(CoderPad, sandbox) you have no debugger and no autocompletion: `print`, `assert` and the traceback
are all you get. At your desk you have `pdb`, VS Code, `logging` and the profiler — being able to
name them matters as much as knowing how to use them.

## Reading a traceback

```text
Traceback (most recent call last):
  File "app.py", line 41, in <module>
    main()
  File "app.py", line 28, in main
    total = sum(row["temp"] for row in rows)
            ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  File "app.py", line 28, in <genexpr>
    total = sum(row["temp"] for row in rows)
KeyError: 'temp'
```

| What you read | Where |
|---|---|
| The **type** and message of the error | last line (`KeyError: 'temp'`) |
| The exact **location** of the error | last `File ...` before that line, with the `^^^` under the faulty expression |
| The call **path** | the `File` lines from the top (outermost) down to the bottom (innermost) |
| The code line | copied under each `File`, no need to open the editor |

You read bottom-up: first *what*, then *where*, then *how you got there*. A comprehension traceback
shows the same line twice: the `in <genexpr>` frame is the one that actually raised.

### Chained exceptions

```text
ValueError: invalid literal for int() with base 10: ''

During handling of the above exception, another exception occurred:
...
TypeError: unsupported operand type(s) for +: 'int' and 'NoneType'
```

- `During handling of the above exception…`: an exception raised **inside** an `except`. The first
  one is usually the real cause.
- `The above exception was the direct cause…`: an explicit `raise X from exc`.
- `raise X from None` hides the cause (avoid it: you lose the information).

## `print`, the tool that works everywhere

```python
print(f"{value=}")            # value=42      name, =, then repr() of the value
print(repr(line))             # 'a;b \n'      shows spaces, \n, quotes
print(rows, file=sys.stderr)  # on stderr, next to the real errors
print("étape 2", flush=True)  # piped output: without flush, nothing shows before the end
```

`repr()` is the habit that saves an hour of doubt: `"31.4"` (string) and `31.4` (float) look alike
on screen, not in `repr`. Same for `'\n'`, `None`, `True`, `nan`, and for trailing spaces at the end
of a line.

For a nested structure, `pprint` makes it readable:

```python
from pprint import pprint
pprint(record, width=100, sort_dicts=False)
```

Three techniques that replace a debugger:

| Technique | In practice |
|---|---|
| Shrink the input | reproduce the failure with 3 lines instead of 300 |
| Print around the value | `print("before", x)` / `print("after", x)`: the value that changes is the faulty line |
| Set invariants | `assert x is not None, f"line {i}"`: the error fires in the right place, with the context |

## `pdb`, the standard library debugger

```python
def parse(raw):
    breakpoint()              # 3.7+: starts pdb here
    return int(raw)
```

- `python3 -m pdb script.py`: stops on the first line.
- `PYTHONBREAKPOINT=0 python3 script.py`: disables every `breakpoint()` (useful in CI).
- `python3 -m pdb -c continue script.py`: only opens pdb at the moment of the crash.

| Command | Effect |
|---|---|
| `n` / `s` / `r` | next line / step into the call / run until `return` |
| `c` | continue to the next breakpoint |
| `l` / `ll` | source around the line / the whole function |
| `p expr` / `pp expr` | print / pretty-print an expression |
| `w` | current call stack |
| `u` / `d` | go up / go down one frame |
| `b file:12` / `b func` / `tbreak` | breakpoint / temporary breakpoint |
| `condition 1 x > 10` | makes breakpoint 1 conditional |
| `!stmt` | execute a Python statement |
| `interact` | REPL in the current frame |
| `q` | quits (and kills the program) |

## `logging` instead of `print`

In a real project, leftover `print` calls pollute the output and cannot be switched off. `logging`
gives you a level, a timestamp and a module per line, and is configured through an environment
variable.

```python
import logging

logging.basicConfig(level=logging.DEBUG, format="%(levelname)s %(name)s: %(message)s")
log = logging.getLogger(__name__)

log.debug("row=%r", row)              # %r: lazy formatting, no f-string
try:
    parse(row)
except ValueError:
    log.exception("ligne illisible : %r", row)   # includes the traceback
```

`log.exception` is equivalent to `log.error(..., exc_info=True)`: it is the only clean way to keep
the traceback in the log. `logging.DEBUG` by hand, `logging.WARNING` in production.

## Measure instead of guessing

```python
import time

start = time.perf_counter()          # never time.time() for a duration
...
print(f"{(time.perf_counter() - start) * 1000:.1f} ms")
```

```bash
python3 -m timeit -s "xs = list(range(1000))" "sum(xs)"
python3 -m cProfile -s cumtime script.py | head -15
```

| Tool | Answer |
|---|---|
| `timeit` | which variant is fastest (micro-benchmark, automatic loop) |
| `python3 -m cProfile -s cumtime script.py` | where the time goes (`cumtime` cumulative, `tottime` own time) |
| `cProfile -o out.prof script.py` then `pstats.Stats("out.prof").sort_stats("cumtime").print_stats(10)` | replay a profile, compare two versions |
| `-X tracemalloc=10` or `tracemalloc.start()` | where memory goes, allocations per line |
| `-X dev`, `-W error` | warnings as errors, development checks |
| `faulthandler` (`-X faulthandler`) | Python traceback when a C module crashes (segfault) |

## The tools on your desk

| Tool | What it brings |
|---|---|
| **VS Code** | `F5`, **conditional** breakpoints and **logpoints** (log without stopping), *Watch*, *Call Stack*, *Debug Console* that evaluates in the current frame |
| `launch.json` | `"justMyCode": false` to step into libraries, `"args"`, `"cwd"`, `"env"` |
| **PyCharm** | same features, *Evaluate Expression*, attach to a remote process |
| `pdb++` / `ipdb` / `pudb` | `pdb` with colors, completion, or a full-screen interface |
| `rich.traceback.install()` | colored tracebacks with the source code and the local variables |
| **pytest** | `-x` (stop at the first failure), `--pdb` (pdb at the point of failure), `--lf` (rerun the failures), `-k pattern`, `-s` (keep `print`s) |
| **ruff** / **mypy** | find unused variables, dead imports, wrong types — before running |

## Symptom → cause

| Error | Most frequent cause |
|---|---|
| `UnboundLocalError` | assignment in the function **and** a read before it: the variable is local everywhere |
| `NameError` | typo, missing import, variable defined in another scope |
| `TypeError: 'NoneType' object is not subscriptable` | a function with no `return` (or an `except` that swallows) returned `None` |
| `KeyError` | missing key: `d.get(k, default)` or `in` before accessing |
| `IndexError` | exclusive bound, empty list, forgotten `range(len(xs) - 1)` |
| `ValueError: too many values to unpack` | `split` without `maxsplit`, line with one separator too many |
| `AttributeError: 'str' object has no attribute ...` | you kept a string instead of the object (JSON not loaded, extra `str()`) |
| `RecursionError` | missing base case, or recursion on a cyclic structure |
| `TypeError: unhashable type: 'list'` | a list as a dict key or in a set: use a tuple |
| Wrong result, no error | `is` instead of `==`, integer division `//`, rounding, shared mutable default |

## No terminal: CoderPad and the sandbox

An interactive debugger needs a terminal. CoderPad runs your code on hidden inputs; the site's
sandbox runs `python3 -` on pipes. In both cases `breakpoint()` fails or never takes over.

| What works | What does not work |
|---|---|
| `print(..., flush=True)` and `print(..., file=sys.stderr)` | `breakpoint()`, `pdb.set_trace()`, `input()` |
| `assert` to locate the faulty step | VS Code breakpoints, hot reload |
| `try/except` + `traceback.print_exc()` around the suspect block | debugging "as you go" in a long program |
| replay the smallest failing case, by hand | counting on time: the sandbox kills at 15 s |

The go-to move in a test: reproduce the failure on a tiny case, put an `assert` at the suspect spot, then
replace the assert with the correct code. It is faster than any debugger when you have none.
