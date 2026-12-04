# Models and fields

A model is a class describing a table, its columns and its rules. The framework
derives the SQL from it, but almost none of what it derives is a constraint: the
model describes what Django knows, not what sqlite enforces.

## The working model

```python
class Book(models.Model):
    title = models.CharField(max_length=120)
    pages = models.IntegerField(default=0)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    published_on = models.DateField()
    in_print = models.BooleanField(default=True)
    author = models.ForeignKey(Author, on_delete=models.CASCADE, related_name='books')

    class Meta:
        ordering = ['title']

    def __str__(self):
        return self.title
```

| Piece | What it does | What it does not do |
|---|---|---|
| `CharField(max_length=…)` | a text column, a length Django knows | no `VARCHAR(n)` in sqlite: nothing is truncated |
| `null=True` | allows `NULL` in the database | validates nothing in a form |
| `blank=True` | allows an empty value in a form | does not allow `NULL` in the database |
| `default=…` | a value when the field is omitted | not a SQL `DEFAULT` on the column |
| `unique=True` | a unique index in the database | not a validation: the error is `IntegrityError` |
| `Meta.ordering` | an `ORDER BY` added to every query | not a storage order |
| `__str__` | the readable representation (admin, shell) | nothing else: `repr()` ignores it |

## Validation is not automatic

`save()` and `create()` write. They never call `full_clean()`: an empty
`CharField(blank=False)` reaches the database without a word.

```python
Book.objects.create(title='', pages=-3)   # accepted: the database does not judge
book.full_clean()                          # ValidationError, here only
```

The exceptions you get are therefore database ones, not Python ones:
`IntegrityError` for a constraint sqlite enforces (`NOT NULL`, `UNIQUE`),
nothing at all for lengths and `choices`.

## `null` and emptiness

Two different empties, and confusing them costs a wrong query:

```python
title = models.CharField(max_length=120, blank=True)      # '' in the database
birth_year = models.IntegerField(null=True, blank=True)   # NULL in the database
```

`filter(title__isnull=True)` never finds a `CharField`: the value is `''`, not
`NULL`. On a text field, `null=True` creates two empties that do not compare the
way you expect.

## Defaults

`default=[]` is evaluated once, at import: every object without an explicit
value shares the same list. A mutable value is always written as a function.

```python
tags = models.JSONField(default=list)     # correct
tags = models.JSONField(default=[])       # one list for everybody
```

`auto_now=True` and `auto_now_add=True` are set by `pre_save`, hence by
`save()` **and** by `bulk_create()`. It is `QuerySet.update()` and
`bulk_update()` that write the SQL themselves: the column keeps its old value,
without an error.

```python
book.save()                                  # updated_at moves
Book.objects.filter(pk=1).update(pages=10)   # updated_at does not move
```

## The field's type is the value's type

The ORM returns no strings: it returns the field's type, and `repr()` shows it.

| Field | Returned value | `repr()` |
|---|---|---|
| `IntegerField` | `int` | `224` |
| `DecimalField` | `Decimal` | `Decimal('9.50')` |
| `DateField` | `date` | `datetime.date(1972, 11, 1)` |
| `DateTimeField` (`USE_TZ`) | UTC `datetime` | `datetime.datetime(2024, 5, 1, 12, 0, tzinfo=datetime.timezone.utc)` |
| `BooleanField` | `bool` | `True` |

`price == 9.5` is false against a `Decimal('9.50')` — you need
`Decimal('9.50')`, or `str(price)` when the goal is to display it.

## Order

`Meta.ordering` applies to **every** query on the model, including a bare
`Book.objects.all()`, and it costs a sort. `order_by()` replaces it, and
`order_by()` with no argument cancels it.

```python
Book.objects.all()            # ORDER BY title
Book.objects.order_by('-pk')  # ORDER BY id DESC
Book.objects.order_by()       # no ORDER BY: the engine's order comes back
```

Without `Meta.ordering` and without `order_by()`, the order is not guaranteed:
sqlite usually returns insertion order, which is not a promise.

## Identity

Every model has a primary key. By default Django adds an `id` field
(`AutoField`), and `pk` is an alias that always points at the primary key,
whatever its name.

```python
Book.objects.get(pk=2)   # same as get(id=2) here
Book._meta.pk.name       # 'id'
```
