# Relations

Django knows three relations: the foreign key (`ForeignKey`), the one-to-one
(`OneToOneField`) and the many-to-many (`ManyToManyField`). Each has two sides,
and both trap: the side that carries the column, and the side that carries none.

## The two sides

```python
class Book(models.Model):
    author = models.ForeignKey(Author, on_delete=models.CASCADE, related_name='books')


Book.objects.get(pk=1).author        # the object, one query on first access
Book.objects.get(pk=1).author_id     # the column, already loaded
author.books.all()                   # reverse side, through related_name
```

| Spelling | Query | Note |
|---|---|---|
| `book.author_id` | none | the column’s value |
| `book.author` | one, when not loaded | the whole object |
| `book.author.name` | one more | |
| `author.books.all()` | one | without `related_name`: `book_set` |

`related_name` replaces `book_set`, it does not add to it.

## `on_delete`

| Value | Effect |
|---|---|
| `CASCADE` | deletes the pointing rows |
| `PROTECT` | raises `ProtectedError`, nothing is deleted |
| `SET_NULL` | nulls the key (requires `null=True`) |
| `SET_DEFAULT` | sets the default value (requires a `default`) |
| `DO_NOTHING` | lets the database break the constraint |

It is a model rule, applied by Django in Python: `TRUNCATE` or a hand-written
`DELETE` does not trigger it.

## Many-to-many

```python
book.tags.add(sf, essai)      # appends, no duplicate (unique on the pair)
book.tags.set([sf])           # aligns on the list: drops the others
book.tags.remove(essai)       # drops one entry
book.tags.all()               # one query
book.tags.count()             # one query too
```

`set()` replaces, `add()` appends. The join table (`shop_book_tags`) is created
by the field, and its name appears nowhere in the code.

Filtering from the other side works symmetrically:

```python
Book.objects.filter(tags__name="sf")        # join to shop_tag
Tag.objects.filter(books__in_print=False)   # from the tag, with distinct() when needed
```

## N+1: the cost of relations

```python
for book in Book.objects.all():
    print(book.author.name)      # 1 + N queries
```

Two tools, two cases:

| Relation | Tool | Queries |
|---|---|---|
| foreign key, one-to-one | `select_related('author')` | 1 join |
| many-to-many, reverse | `prefetch_related('tags')` | 2 queries |
| reverse foreign key | `prefetch_related('books')` | 2 queries |

`select_related` refuses a many-to-many (`FieldError`): one join cannot return
several rows per object without duplicating the object.

```python
Book.objects.select_related('author')            # 1 query, author in the row
Book.objects.prefetch_related('tags')            # 1 + 1, tags in memory
Book.objects.prefetch_related(Prefetch('tags', queryset=Tag.objects.filter(name='sf')))
```

A prefetch is read through `book.tags.all()`. `book.tags.filter(...)` goes back
to the database: to filter inside the prefetch you need a `Prefetch` object with
its queryset.

## Counting queries

```python
from django.test.utils import CaptureQueriesContext

with CaptureQueriesContext(connection) as captured:
    [book.author.name for book in Book.objects.all()]
len(captured.captured_queries)    # 7 with 6 books, 1 with select_related
```

A view that walks a relation without measuring is a view doing N+1.
