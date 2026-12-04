"""The rows every drill starts from.

`load()` runs after the schema is created and before an example is evaluated,
so a drill never has to build its own data — and two examples of the same drill
never see each other's writes: the database is dropped and seeded again for
each one.

The data is small on purpose, but it carries the cases that decide the output
of a query written from memory: an author with no `birth_year`, a book that is
not `in_print`, a book with no `publisher`, and a book order that differs from
the model's `Meta.ordering`.

    authors   1 Le Guin (US, 1929)  2 Calvino (IT, 1923)  3 Maalouf (FR, 1949)
              4 Anonyme (FR, no birth_year)
    publishers 1 Gallimard (Paris)  2 Le Livre de Poche (Paris)  3 Ace Books (no city)
    tags      sf, classique, essai
              'La Main gauche de la nuit' carries two tags (sf and classique), which
              is what makes the twice-joined-filter trap visible in a drill.
"""

from datetime import date
from decimal import Decimal

from shop.models import Author, Book, Publisher, Tag


def load():
    le_guin = Author.objects.create(name='Le Guin', country='US', birth_year=1929)
    calvino = Author.objects.create(name='Calvino', country='IT', birth_year=1923)
    maalouf = Author.objects.create(name='Maalouf', country='FR', birth_year=1949)
    Author.objects.create(name='Anonyme', country='FR', birth_year=None)

    gallimard = Publisher.objects.create(name='Gallimard', city='Paris')
    poche = Publisher.objects.create(name='Le Livre de Poche', city='Paris')
    Publisher.objects.create(name='Ace Books')

    sf = Tag.objects.create(name='sf')
    classique = Tag.objects.create(name='classique')
    essai = Tag.objects.create(name='essai')

    def book(title, pages, price, published_on, author, publisher, in_print, tags):
        row = Book.objects.create(
            title=title,
            pages=pages,
            price=Decimal(price),
            published_on=published_on,
            author=author,
            publisher=publisher,
            in_print=in_print,
        )
        row.tags.set(tags)
        return row

    book('Les Villes invisibles', 224, '9.50', date(1972, 11, 1), calvino, gallimard, True, [classique])
    book('La Main gauche de la nuit', 372, '8.90', date(1969, 1, 1), le_guin, poche, True, [sf, classique])
    book('Les Dépossédés', 384, '8.50', date(1974, 5, 1), le_guin, poche, True, [sf])
    book(
        'Si par une nuit d’hiver un voyageur',
        288,
        '9.90',
        date(1979, 6, 1),
        calvino,
        gallimard,
        False,
        [],
    )
    book('Léon l’Africain', 512, '11.20', date(1986, 3, 1), maalouf, poche, True, [essai])
    book('Les Jardins de lumière', 320, '10.40', date(1991, 9, 1), maalouf, None, True, [])
