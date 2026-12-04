#!/usr/bin/env python3
"""Runs a Django drill's examples against a candidate solution.

The same file is used twice: the browser sandbox copies it into the guest at
/tmp/drills/harness.py and runs it there, and `verify:django` runs it locally.
One implementation, so a drill behaves the same in both places.

What makes it Django and not plain Python: the harness configures the settings,
builds the schema of the `shop` app and seeds it **before every example**, so
an example that writes rows never decides the verdict of the next one. A drill
therefore reads like a query, and its examples are independent.

Protocol, one JSON object on stdin, one JSON line on stdout:

    in : {"solution": "<source>", "examples": [[expr, expected], ...]}
    out: {"stage": "ok", "output": "<what the solution printed>",
          "results": [{"status": "pass" | "fail" | "manual",
                       "got": "...", "expected": "..."}]}
         {"stage": "exec_error", "error": "<traceback>", "output": "..."}

An example is an expression to evaluate, or a statement to run when it is not
a valid expression (`book.delete()`). "manual" means the expected value is a
note rather than a Python value, so the actual result is shown and left to the
reader.

Three modes: no argument grades a drill, `--prelude` prints what a drill may
assume (the page shows it), `--free` runs the sandbox editor's source on the
seeded database.
"""
from __future__ import annotations

import ast
import io
import json
import os
import shutil
import sys
import traceback
from contextlib import redirect_stdout

# Django names some of its own exceptions without the usual suffix: an example
# expecting `DoesNotExist`, `MultipleObjectsReturned` or `Http404` must raise it,
# not return a value.
EXCEPTION_SUFFIXES = (
    "Error",
    "Exception",
    "Warning",
    "Interrupt",
    "Exit",
    "DoesNotExist",
    "MultipleObjectsReturned",
    "Http404",
)
NO_VALUE = object()
STDOUT = sys.stdout

HERE = os.path.dirname(os.path.abspath(__file__))
# Three files, three lives: the drill session's database, the template every run
# restores it from, and the sandbox's own — a free run writes rows, and it must
# never meet a drill's database.
DATABASE = os.path.join(HERE, "db.sqlite3")
TEMPLATE = os.path.join(HERE, "db.template.sqlite3")
FREE_DATABASE = os.path.join(HERE, "db.free.sqlite3")
# The `shop` package sits next to the harness; Python only puts the script's own
# directory on the path, so the project is added here rather than by the caller.
PROJECT = os.path.join(HERE, "project")
if PROJECT not in sys.path:
    sys.path.insert(0, PROJECT)

# The drills are about the query, not the import: their answers never import.
# The sandbox loads this, so `Book.objects.filter(...)` works as written and the
# cheatsheet can show the same line. Every model of the `shop` app is here.
PRELUDE = """\
import json
from datetime import date, datetime, timedelta
from decimal import Decimal

from django.conf import settings
from django.db import IntegrityError, connection, transaction
from django.db.models import Avg, Count, F, Max, Min, OuterRef, Q, Subquery, Sum, Value
from django.db.models.functions import Length, Lower, Upper
from django.http import Http404, HttpResponse, JsonResponse, QueryDict
from django.shortcuts import get_object_or_404, redirect, render, reverse
from django.utils import timezone

from shop.models import Author, Book, Publisher, Tag
"""


def configure(database: str = DATABASE) -> None:
    """Settings, once per process: sqlite on disk, UTC, the `shop` app."""
    import django
    from django.conf import settings

    if not settings.configured:
        settings.configure(
            DEBUG=False,
            SECRET_KEY="drill-only",
            DATABASES={
                "default": {
                    "ENGINE": "django.db.backends.sqlite3",
                    "NAME": database,
                }
            },
            INSTALLED_APPS=["shop"],
            DEFAULT_AUTO_FIELD="django.db.models.AutoField",
            USE_TZ=True,
            TIME_ZONE="UTC",
        )
    django.setup()


def build(database: str = DATABASE) -> None:
    """Create the schema and load the fixtures.

    `schema_editor` rather than `migrate`: the fixture app has no migrations and
    the management command costs more than the four tables it would create.
    """
    from django.db import connection

    from shop import seed
    from shop.models import Author, Book, Publisher, Tag

    connection.close()
    for suffix in ("", "-wal", "-shm"):
        try:
            os.remove(database + suffix)
        except FileNotFoundError:
            pass
    with connection.schema_editor() as editor:
        for model in (Author, Publisher, Tag, Book):
            editor.create_model(model)
    seed.load()


def reset() -> None:
    """Put the session's database back to the template, in 0.1 ms.

    Every example already runs inside a transaction that is rolled back; this
    covers the rest (a solution that turns autocommit on, closes the connection
    or writes outside the atomic block) for the price of a 52 KB copy, where
    recreating four tables costs 41 ms natively and far more in the guest.
    """
    from django.db import connection

    connection.close()
    shutil.copyfile(TEMPLATE, DATABASE)
    for suffix in ("-wal", "-shm"):
        try:
            os.remove(DATABASE + suffix)
        except FileNotFoundError:
            pass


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

    `book = Book.objects.get(pk=1); book.pages` has to return 224, and
    `book.delete()` has to report no value, so the last statement decides.
    """
    tree = ast.parse(expr, "<example>", mode="exec")
    if not tree.body:
        return NO_VALUE
    head, last = tree.body[:-1], tree.body[-1]
    if head:
        exec(compile(ast.Module(body=head, type_ignores=[]), "<example>", "exec"), namespace)
    if isinstance(last, ast.Expr):
        return eval(compile(ast.Expression(body=last.value), "<example>", "eval"), namespace)
    exec(compile(ast.Module(body=[last], type_ignores=[]), "<example>", "exec"), namespace)
    return NO_VALUE


def run_example(expr: str, expected: str, solution: object) -> dict[str, str]:
    """One example, on a database nobody has written to.

    The example runs inside a transaction that is rolled back, so its writes
    never reach the next example — and nothing has to be rebuilt between two
    of them. A savepoint is cheap; recreating four tables is not.
    """
    from django.db import transaction

    namespace: dict = {"__name__": "__main__"}
    exec(compile(PRELUDE, "<prelude>", "exec"), namespace)  # noqa: S102
    exec(solution, namespace)  # noqa: S102 - the candidate's own source

    try:
        with transaction.atomic():
            value = evaluate(expr, namespace)
            transaction.set_rollback(True)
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


def run_free() -> int:
    """Execute what the sandbox editor holds, on the seeded database.

    A free run is not a drill: nothing is compared, the prints go straight to
    stdout and a traceback goes to stderr, like `python3 -` would.
    """
    source = sys.stdin.read()
    namespace: dict = {"__name__": "__main__"}
    # Its own database: a free run writes rows, and it must never meet a drill's.
    configure(FREE_DATABASE)
    build(FREE_DATABASE)
    exec(compile(PRELUDE, "<prelude>", "exec"), namespace)  # noqa: S102
    try:
        exec(compile(source, "<sandbox>", "exec"), namespace)  # noqa: S102
    except SystemExit:
        raise
    except BaseException:  # noqa: BLE001 - the reader sees their own traceback
        traceback.print_exc()
        return 1
    return 0


def run_drill(payload: dict) -> dict:
    """One drill run: the candidate's source, then one verdict per example."""
    out = io.StringIO()

    with redirect_stdout(out):
        try:
            code = compile(payload["solution"], "<solution>", "exec")
        except (SyntaxError, ValueError):
            return {
                "stage": "exec_error",
                "error": traceback.format_exc(limit=0),
                "output": out.getvalue(),
            }
        try:
            results = [
                run_example(expr, expected, code) for expr, expected in payload["examples"]
            ]
        except BaseException:  # noqa: BLE001 - a broken solution is a failure too
            return {
                "stage": "exec_error",
                "error": traceback.format_exc(),
                "output": out.getvalue(),
            }

    return {"stage": "ok", "output": out.getvalue(), "results": results}


def serve() -> int:
    """One request per line, one answer per line: the framework stays warm.

    `django.setup()` and the schema are paid once per process instead of once
    per run; every run then starts from the template, so a drill never inherits
    another one's rows.
    """
    configure()
    build()
    shutil.copyfile(DATABASE, TEMPLATE)
    emit({"ready": True})
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        reset()
        emit(run_drill(json.loads(line)))
    return 0


def main() -> int:
    if "--prelude" in sys.argv[1:]:
        STDOUT.write(PRELUDE)
        return 0
    if "--serve" in sys.argv[1:]:
        return serve()
    if "--free" in sys.argv[1:]:
        return run_free()

    configure()
    build()
    return emit(run_drill(json.load(sys.stdin)))


if __name__ == "__main__":
    sys.exit(main())
