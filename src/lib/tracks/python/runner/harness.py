#!/usr/bin/env python3
"""Runs a drill's examples against a candidate solution.

The same file is used twice: the browser sandbox copies it into the guest at
/tmp/drills/harness.py and runs it there, and run.py runs it locally. One
implementation, so a drill behaves the same in both places.

Protocol, one JSON object on stdin, one JSON line on stdout:

    in : {"solution": "<source>", "examples": [[expr, expected], ...]}
    out: {"stage": "ok", "output": "<what the solution printed>",
          "results": [{"status": "pass" | "fail" | "manual",
                       "got": "...", "expected": "..."}]}
         {"stage": "exec_error", "error": "<traceback>", "output": "..."}

An example is an expression to evaluate, or a statement to run when it is not
a valid expression (`Point(1, 2).x = 3`, which must raise). "manual" means the
expected value is a note rather than a Python value ("fichier écrit"), so the
actual result is shown and left to the reader.
"""
from __future__ import annotations

import ast
import io
import json
import sys
import traceback
from contextlib import redirect_stdout

EXCEPTION_SUFFIXES = ("Error", "Exception", "Warning", "Interrupt", "Exit")
NO_VALUE = object()
STDOUT = sys.stdout

# The drills are about the expression, not the import: their token answers never
# include one. The sandbox loads these, so a drill behaves like the statement
# suggests (`Counter(xs)`) without hiding anything (the list is shown in the UI).
PRELUDE = """\
from collections import Counter, OrderedDict, defaultdict, deque
from copy import deepcopy
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta
from functools import lru_cache, partial, reduce
from itertools import accumulate, chain, combinations, groupby, islice, product
from statistics import mean, median, mode
from pathlib import Path
from bisect import bisect_left, bisect_right, insort
from math import ceil, floor, sqrt
import csv
import heapq
import json
import math
import re
import statistics
"""


def is_exception_name(text: str) -> bool:
    return text.isidentifier() and text.endswith(EXCEPTION_SUFFIXES)


def matches_exception(exc: BaseException, expected: str) -> bool:
    return any(cls.__name__ == expected for cls in type(exc).__mro__)


def is_literal(text: str) -> bool:
    """True when the expected value is written as a Python value."""
    try:
        ast.literal_eval(text)
    except (ValueError, SyntaxError, MemoryError, RecursionError):
        return False
    return True


def same_number(value: object, expected: str) -> bool:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        return False
    try:
        target = float(expected)
    except ValueError:
        return False
    return abs(float(value) - target) <= 1e-6


def grade(value: object, expected: str) -> str:
    if repr(value) == expected or same_number(value, expected):
        return "pass"
    return "fail" if is_literal(expected) else "manual"


def evaluate(expr: str, namespace: dict):
    """Evaluate an example: an expression, or statements ending in one.

    `add3 = make_adder(3); add3(4)` has to return 7, and `Point(1, 2).x = 3`
    has to raise, so the last statement decides when the rest are statements.
    """
    tree = ast.parse(expr, "<example>", mode="exec")
    if not tree.body:
        return NO_VALUE
    head, last = tree.body[:-1], tree.body[-1]
    if head:
        exec(compile(ast.Module(body=head, type_ignores=[]), "<example>", "exec"), namespace)
    if isinstance(last, ast.Expr):
        return eval(
            compile(ast.Expression(body=last.value), "<example>", "eval"), namespace
        )
    exec(compile(ast.Module(body=[last], type_ignores=[]), "<example>", "exec"), namespace)
    return NO_VALUE


def run_example(expr: str, expected: str, namespace: dict) -> dict[str, str]:
    try:
        value = evaluate(expr, namespace)
    except BaseException as exc:  # noqa: BLE001 - the exception object is the result
        if is_exception_name(expected):
            status = "pass" if matches_exception(exc, expected) else "fail"
        else:
            status = "fail"
        message = str(exc)
        got = f"{type(exc).__name__}: {message}" if message else type(exc).__name__
        return {"status": status, "got": got, "expected": expected}

    if value is NO_VALUE:
        # A statement ran without raising: nothing was returned to compare.
        return {"status": "fail", "got": "pas d'exception", "expected": expected}
    if is_exception_name(expected):
        return {"status": "fail", "got": repr(value), "expected": expected}
    return {"status": grade(value, expected), "got": repr(value), "expected": expected}


def emit(result: dict) -> int:
    # The real stdout, not the redirected one: user prints go in "output".
    STDOUT.write(json.dumps(result, ensure_ascii=False) + "\n")
    STDOUT.flush()
    return 0


def main() -> int:
    if "--prelude" in sys.argv[1:]:
        STDOUT.write(PRELUDE)
        return 0

    payload = json.load(sys.stdin)
    out = io.StringIO()
    namespace: dict = {"__name__": "__main__"}

    with redirect_stdout(out):
        exec(compile(PRELUDE, "<prelude>", "exec"), namespace)  # noqa: S102
        try:
            code = compile(payload["solution"], "<solution>", "exec")
        except (SyntaxError, ValueError):
            return emit(
                {
                    "stage": "exec_error",
                    "error": traceback.format_exc(limit=0),
                    "output": out.getvalue(),
                }
            )
        try:
            exec(code, namespace)  # noqa: S102 - the candidate's own source
        except BaseException:  # noqa: BLE001 - sys.exit() in a solution is a failure too
            return emit(
                {
                    "stage": "exec_error",
                    "error": traceback.format_exc(),
                    "output": out.getvalue(),
                }
            )

        results = [run_example(expr, expected, namespace) for expr, expected in payload["examples"]]

    return emit({"stage": "ok", "output": out.getvalue(), "results": results})


if __name__ == "__main__":
    sys.exit(main())
