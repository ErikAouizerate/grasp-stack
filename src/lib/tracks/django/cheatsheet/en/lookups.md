# Filters and lookups

A lookup is a suffix glued to the field name with `__`. Without it, the value is
compared as it is; with it, the ORM decides the SQL operator.

## The lookups you actually write

| Spelling | SQL | Trap |
|---|---|---|
| `title__exact="x"` | `= 'x'` | case matters |
| `title__iexact="x"` | case-insensitive `LIKE 'x'` | `i` = case-insensitive |
| `title__contains="x"` | `LIKE '%x%'` | sqlite ignores ASCII case, PostgreSQL does not |
| `title__icontains="x"` | case-insensitive `LIKE '%x%'` | |
| `title__startswith="x"` | `LIKE 'x%'` | `endswith` for the other end |
| `pages__gt=300` | `> 300` | `gte`, `lt`, `lte` |
| `pk__in=[1, 2]` | `IN (1, 2)` | empty list → no result, no error |
| `birth_year__isnull=True` | `IS NULL` | `=None` is translated the same |

```python
Book.objects.filter(title__contains="nuit")      # sqlite: “NUIT” matches
Book.objects.filter(pk__in=[])                    # empty queryset
Book.objects.filter(published_on__range=(a, b))   # BETWEEN, bounds included
Book.objects.filter(published_on__year=1972)      # extracts the year in SQL
```

`__contains` escapes the `%` and `_` wildcards itself: the value is matched
literally, without the caller doing anything.

## `exclude` is not `filter`

```python
Book.objects.exclude(a=1, b=2)              # NOT (a AND b)
Book.objects.exclude(a=1).exclude(b=2)      # NOT a AND NOT b
Book.objects.filter(a=1).exclude(b=2)       # a AND NOT b
```

The arguments of one `exclude` share a single negation. That difference produces
more wrong queries in code review than any other.

## `Q` to compose

```python
from django.db.models import Q

Book.objects.filter(Q(pages__lt=250) | Q(in_print=False))
Book.objects.filter(~Q(tags__name="sf"))
Book.objects.filter(Q(a=1) & Q(b=2) | Q(c=3))   # (a AND b) OR c
```

`&` binds tighter than `|`, as in Python: a different intent is written with
parentheses.

Two conditions on **the same** relation inside one `filter` share a single join,
so two different rows cannot satisfy them:

```python
Book.objects.filter(tags__name="sf", tags__name__startswith="class")         # []
Book.objects.filter(tags__name="sf").filter(tags__name__startswith="class")  # 1 book
```

## `F` to compare two columns

```python
from django.db.models import F

Book.objects.filter(price__gt=F("pages") / 100)
Book.objects.update(pages=F("pages") + 10)
```

`F` names a column inside the expression: the computation happens in the
database, with no round trip and no overwritten stale value.

## `get`’s exceptions

| Call | On zero rows | On several |
|---|---|---|
| `get(pk=1)` | `Book.DoesNotExist` | `Book.MultipleObjectsReturned` |
| `filter(...).first()` | `None` | the first one |
| `get_object_or_404` | `Http404` | `MultipleObjectsReturned` |
| `qs[0]` | `IndexError` | the first one |

`get()` assumes uniqueness: on a non-unique field, filter and pick explicitly.
