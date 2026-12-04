# Writes and transactions

Reading is choosing a queryset. Writing is choosing *which door*: `save()`,
`QuerySet.update()`, `bulk_create()` and `get_or_create()` do not go through the
same code, so they do not call the same signals nor the same fields.

## The doors of writing

| Write | `save()` | Signals | `auto_now` | Queries |
|---|---|---|---|---|
| `obj.save()` | yes | yes | yes | 1 `UPDATE` of every column |
| `Model.objects.create(...)` | yes | yes | yes | 1 `INSERT` |
| `qs.update(...)` | no | no | no | 1 `UPDATE` |
| `bulk_create([...])` | no | no | partial | 1 `INSERT` per batch |
| `get_or_create` | yes | yes | yes | 1 `SELECT` + 0 or 1 `INSERT` |
| `update_or_create` | yes | yes | yes | 1 `SELECT` + 1 `UPDATE` |

`save()` compares nothing: it rewrites every column. On a wide table or with a
trigger, that is `save(update_fields=['pages'])`.

```python
book.save()                                   # UPDATE every column
book.save(update_fields=['pages'])            # UPDATE pages only
Book.objects.filter(pk=1).update(pages=10)    # direct UPDATE, no signals
Book.objects.bulk_create([...])               # one INSERT per batch, no save()
```

## Aggregates are not `Decimal`

```python
Book.objects.aggregate(total=Sum('price'))['total']
# sqlite: Decimal('58.4000000000000')
```

sqlite has no decimal type: the sum goes through a float, which Django converts
back. An amount is therefore written `total.quantize(Decimal('0.01'))` before
being displayed or stored.

## Transactions

```python
from django.db import transaction

with transaction.atomic():
    order = Order.objects.create(...)
    Line.objects.bulk_create([...])
```

An exception leaving the block rolls everything back. A SQL error **caught inside**
the block breaks the transaction: the next query raises
`TransactionManagementError`.

```python
with transaction.atomic():
    try:
        Tag.objects.create(name='sf')     # IntegrityError
    except IntegrityError:
        pass
    Book.objects.count()                  # TransactionManagementError
```

The clean way out is a nested `atomic()`, which creates a savepoint:

```python
with transaction.atomic():
    try:
        with transaction.atomic():        # savepoint
            Tag.objects.create(name='sf')
    except IntegrityError:
        pass
    Book.objects.count()                  # 6
```

## Concurrency

```python
Book.objects.filter(pk=1).update(pages=F('pages') + 10)   # atomic in the database
Book.objects.select_for_update().get(pk=1)                # row lock
```

`F` does the arithmetic on the SQL side: two concurrent writes add up instead of
overwriting each other. `select_for_update` requires a transaction, and **sqlite
ignores it**: that engine has no row lock.

## Deletion

```python
book.delete()      # (2, {'shop.Book_tags': 1, 'shop.Book': 1})
```

The first number is the total of deleted rows, the dict details per table — the
many-to-many join row counts, hence two rows for a book carrying one tag.
A `Book.objects.all().delete()` does not go through `Model.delete()` on each
object, but it does emit `pre_delete` and `post_delete` for the objects it
fetched.
