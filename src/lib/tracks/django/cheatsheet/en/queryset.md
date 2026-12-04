# QuerySet and laziness

A `QuerySet` is a query described, not run. Everything else follows: what
triggers the SQL, what gets cached, and why an innocent loop sends thirty
queries.

## What evaluates, what does not

| Spelling | Query? |
|---|---|
| `Book.objects.all()` | no, the object is built |
| `Book.objects.filter(...)` | no, a new queryset |
| `list(qs)`, `for x in qs` | yes, every row |
| `len(qs)` | yes, every row, then counted in Python |
| `qs.count()` | yes, a `SELECT COUNT(*)` |
| `qs.exists()` | yes, a `SELECT 1 … LIMIT 1` |
| `if qs:` | yes, the whole queryset |
| `qs[0]`, `qs[:3]` | yes, bounded by `LIMIT`/`OFFSET` |
| `print(qs)`, f-string | yes: `repr` evaluates |

```python
qs = Book.objects.all()          # nothing
qs = qs.filter(pages__gt=300)    # nothing, and the original qs is untouched
if qs:                            # one query, every row
    qs.exists()                   # one more query, but a single row
```

## The cache lives on the object

```python
qs = Book.objects.all()
list(qs)        # 1 query, result cached
len(qs)         # 0 query: the cache answers
Book.objects.create(...)
list(qs)        # still the snapshot from before
```

A queryset reused long after its evaluation returns a snapshot. The current
state needs a new queryset — the most frequent source of stale lists in a view.

`count()` never reads the cache: it goes back to the database for an up-to-date
number.

## Slicing and ordering

```python
Book.objects.order_by('-published_on')[:3]     # LIMIT 3, sorted in the database
Book.objects.all()[5]                          # LIMIT 1 OFFSET 5
Book.objects.all()[-1]                         # TypeError: reverse order unsupported
Book.objects.all()[:3].filter(in_print=True)   # TypeError: slice already taken
Book.objects.order_by()                        # cancels Meta.ordering
```

Once sliced, a queryset is frozen: filter first, slice afterwards.

## Columns instead of objects

```python
Book.objects.values('title', 'pages')      # [{'title': …, 'pages': …}, …]
Book.objects.values_list('title', flat=True)  # ['…', '…']
Book.objects.only('title')                 # partial objects, other access = query
```

`values()` avoids instantiating models and brings back only the requested
columns: it is the default choice for a table or a JSON response.

## Measuring

```python
from django.test.utils import CaptureQueriesContext

with CaptureQueriesContext(connection) as captured:
    list(Book.objects.all())
len(captured.captured_queries)   # 1
```

The query count is the only honest measurement of a view: a `len(qs)` inside a
loop shows up at once, a forgotten laziness does not.
