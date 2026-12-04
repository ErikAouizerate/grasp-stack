"""The models every drill of this track reads.

The sandbox writes this package into the guest and adds it to
`INSTALLED_APPS`, so a drill imports the models by name without building an
app first. The schema stays deliberately small: a foreign key, a nullable
foreign key, a many-to-many and one field of each kind that traps people —
`DecimalField`, `DateField`, a default, a `Meta.ordering`.

`in_print`, `publisher` (nullable) and the ordering are the three things the
drills ask about most: they decide the output of a query nobody wrote down.
"""

from django.db import models


class Author(models.Model):
    name = models.CharField(max_length=80)
    country = models.CharField(max_length=2, default='FR')
    birth_year = models.IntegerField(null=True, blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class Publisher(models.Model):
    name = models.CharField(max_length=80)
    city = models.CharField(max_length=80, blank=True, default='')

    def __str__(self):
        return self.name


class Tag(models.Model):
    name = models.CharField(max_length=30, unique=True)

    def __str__(self):
        return self.name


class Book(models.Model):
    title = models.CharField(max_length=120)
    pages = models.IntegerField(default=0)
    price = models.DecimalField(max_digits=6, decimal_places=2)
    published_on = models.DateField()
    in_print = models.BooleanField(default=True)
    author = models.ForeignKey(Author, on_delete=models.CASCADE, related_name='books')
    publisher = models.ForeignKey(
        Publisher,
        on_delete=models.SET_NULL,
        related_name='books',
        null=True,
        blank=True,
    )
    tags = models.ManyToManyField(Tag, related_name='books', blank=True)

    class Meta:
        ordering = ['title']

    def __str__(self):
        return self.title
