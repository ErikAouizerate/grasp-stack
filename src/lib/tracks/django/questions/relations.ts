import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`book = Book.objects.get(pk=1)`. Laquelle de ces trois expressions ne déclenche aucune requête ?',
			en: '`book = Book.objects.get(pk=1)`. Which of these three expressions triggers no query?'
		},
		['book.author_id', 'book.author', 'book.author.name', 'Aucune des trois'],
		0,
		{
			fr: '`author_id` est la colonne, chargée avec la ligne ; `author` est un objet à construire, donc une requête de plus au premier accès.',
			en: '`author_id` is the column, loaded with the row; `author` is an object to build, hence one more query on first access.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`for book in Book.objects.all(): print(book.author.name)` sur 6 livres de 4 auteurs. Combien de requêtes ?',
			en: '`for book in Book.objects.all(): print(book.author.name)` on 6 books by 4 authors. How many queries?'
		},
		['7 : une par livre, plus celle des livres', '2 : les livres puis les auteurs', '6', '4 : une par auteur'],
		0,
		{
			fr: 'Chaque `book.author` interroge la base pour lui-même : c’est le N+1, et le cache de Django ne partage pas les objets entre deux instances.',
			en: 'Every `book.author` queries the database for itself: that is N+1, and Django’s cache does not share objects between two instances.'
		}
	),
	q(
		'facile',
		{
			fr: 'Pour charger d’avance un many-to-many, quelle méthode ?',
			en: 'To load a many-to-many ahead of time, which method?'
		},
		['prefetch_related', 'select_related', 'select_related avec `__`', 'Aucune : un many-to-many se charge toujours à la demande'],
		0,
		{
			fr: '`select_related` fait une jointure SQL, donc une seule ligne par objet : il ne sait pas faire un résultat multiple, ce qui est le cas d’un many-to-many.',
			en: '`select_related` builds one SQL join, so one row per object: it cannot handle a multiple result, which a many-to-many is.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`Book.objects.select_related("tags")` : que se passe-t-il ?',
			en: '`Book.objects.select_related("tags")`: what happens?'
		},
		[
			{ fr: '`FieldError` : `select_related` refuse un many-to-many', en: '`FieldError`: `select_related` refuses a many-to-many' },
			{ fr: 'Les tags sont chargés en une requête', en: 'The tags are loaded in one query' },
			{ fr: 'Les tags sont chargés, en deux requêtes', en: 'The tags are loaded, in two queries' },
			{ fr: 'La requête part mais les tags restent vides', en: 'The query runs but the tags stay empty' }
		],
		0,
		{
			fr: 'Le message est explicite : `select_related` ne suit que les relations « une » ; pour un many-to-many ou une relation inverse, c’est `prefetch_related`.',
			en: 'The message is explicit: `select_related` only follows “one” relations; for a many-to-many or a reverse relation, use `prefetch_related`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`publisher = ForeignKey(Publisher, on_delete=models.SET_NULL)` sans `null=True` : que signale Django ?',
			en: '`publisher = ForeignKey(Publisher, on_delete=models.SET_NULL)` without `null=True`: what does Django report?'
		},
		[
			{ fr: 'Une erreur de champ : `SET_NULL` exige `null=True`', en: 'A field error: `SET_NULL` requires `null=True`' },
			{ fr: 'Rien : `SET_NULL` met la valeur à zéro', en: 'Nothing: `SET_NULL` sets the value to zero' },
			{ fr: 'Rien : la ligne est supprimée en cascade', en: 'Nothing: the row is deleted in cascade' },
			{ fr: 'Un avertissement au premier `migrate`', en: 'A warning on the first `migrate`' }
		],
		0,
		{
			fr: '`SET_NULL` écrit `NULL` : sans `null=True` la colonne est `NOT NULL` et la suppression de l’éditeur violerait la contrainte. Rien ne lève à la déclaration : c’est le contrôle système `fields.E320` qui le signale.',
			en: '`SET_NULL` writes `NULL`: without `null=True` the column is `NOT NULL` and deleting the publisher would break the constraint. Nothing raises at declaration: the `fields.E320` system check reports it.'
		}
	),
	q(
		'facile',
		{
			fr: '`author = ForeignKey(Author, related_name="books")`. Quelle écriture donne les livres d’un auteur ?',
			en: '`author = ForeignKey(Author, related_name="books")`. Which spelling gives an author’s books?'
		},
		['author.books.all()', 'author.book_set.all()', 'author.books_set.all()', 'Book.objects.filter(author=author).books'],
		0,
		{
			fr: '`related_name` remplace le nom par défaut (`book_set`) du côté inverse : les deux ne coexistent pas, et `book_set` disparaît.',
			en: '`related_name` replaces the default name (`book_set`) on the reverse side: the two do not coexist, and `book_set` disappears.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`publisher` est `null=True` et le livre n’a pas d’éditeur. Que fait `book.publisher.name` ?',
			en: '`publisher` is `null=True` and the book has no publisher. What does `book.publisher.name` do?'
		},
		[
			{ fr: '`AttributeError` : `book.publisher` vaut `None`', en: '`AttributeError`: `book.publisher` is `None`' },
			{ fr: 'Rend une chaîne vide', en: 'Returns an empty string' },
			{ fr: 'Rend `None`', en: 'Returns `None`' },
			{ fr: 'Rend une chaîne `"None"`', en: 'Returns the string `"None"`' }
		],
		0,
		{
			fr: 'Une clé étrangère nulle rend `None`, pas un objet vide : c’est `book.publisher and book.publisher.name` ou `getattr(...)`, jamais un `.` direct sans garde.',
			en: 'A null foreign key returns `None`, not an empty object: use `book.publisher and book.publisher.name` or `getattr(...)`, never a bare `.` without a guard.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Book.objects.prefetch_related("tags")` puis `[book.tags.filter(name="sf") for book in books]`. Combien de requêtes ?',
			en: '`Book.objects.prefetch_related("tags")` then `[book.tags.filter(name="sf") for book in books]`. How many queries?'
		},
		[
			{ fr: 'Une requête par livre : `filter()` ignore le prefetch', en: 'One query per book: `filter()` ignores the prefetch' },
			{ fr: 'Deux requêtes en tout : le prefetch sert au `filter()`', en: 'Two queries in total: the prefetch serves the `filter()`' },
			{ fr: 'Une seule requête', en: 'One single query' },
			{ fr: '`FieldError` : `filter()` sur un many-to-many prefetché', en: '`FieldError`: `filter()` on a prefetched many-to-many' }
		],
		0,
		{
			fr: '`book.tags.all()` lit le cache du prefetch, mais `book.tags.filter(...)` est une nouvelle requête : pour filtrer dans le prefetch, il faut un objet `Prefetch` avec son queryset.',
			en: '`book.tags.all()` reads the prefetch cache, but `book.tags.filter(...)` is a new query: to filter inside the prefetch you need a `Prefetch` object with its queryset.'
		}
	),
	q(
		'moyen',
		{
			fr: '`book.tags.add(sf, essai)` puis `book.tags.set([sf])`. Que contient `book.tags.all()` ?',
			en: '`book.tags.add(sf, essai)` then `book.tags.set([sf])`. What does `book.tags.all()` hold?'
		},
		['Uniquement `sf` : `set()` remplace la collection', '`sf` et `essai` : `set()` ajoute', 'Rien : `set()` vide la collection', 'Une erreur : `add` et `set` ne se mélangent pas'],
		0,
		{
			fr: '`add` ajoute, `set` aligne la collection sur la liste donnée (elle enlève donc les autres), `remove` enlève une entrée précise.',
			en: '`add` appends, `set` aligns the collection on the given list (so it drops the others), and `remove` drops one precise entry.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`Author.objects.filter(books__pages__gt=400)` sur des auteurs à plusieurs livres. Qu’ajoute `distinct()` ?',
			en: '`Author.objects.filter(books__pages__gt=400)` on authors with several books. What does `distinct()` add?'
		},
		[
			{ fr: 'Il enlève les auteurs répétés par la jointure', en: 'It removes the authors repeated by the join' },
			{ fr: 'Il trie les résultats', en: 'It sorts the results' },
			{ fr: 'Il limite à un livre par auteur', en: 'It limits to one book per author' },
			{ fr: 'Rien : un `filter` sur une relation dédoublonne déjà', en: 'Nothing: a `filter` on a relation already deduplicates' }
		],
		0,
		{
			fr: 'Une requête sur une relation inverse rend une ligne par livre : `distinct()` ramène une ligne par auteur — sans lui, un auteur de trois livres gros apparaît trois fois.',
			en: 'A query across a reverse relation returns one row per book: `distinct()` brings it back to one row per author — without it, an author of three long books appears three times.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle `on_delete` empêche la suppression d’un auteur qui a encore des livres ?',
			en: 'Which `on_delete` prevents deleting an author who still has books?'
		},
		['PROTECT', 'CASCADE', 'SET_NULL', 'DO_NOTHING'],
		0,
		{
			fr: '`PROTECT` lève `ProtectedError` ; `CASCADE` supprime les livres, `SET_NULL` met la clé à `NULL` (avec `null=True`), `DO_NOTHING` laisse la base casser la contrainte.',
			en: '`PROTECT` raises `ProtectedError`; `CASCADE` deletes the books, `SET_NULL` nulls the key (with `null=True`), `DO_NOTHING` lets the database break the constraint.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`book.tags.count()` sur un livre qui porte deux fois le même tag ajouté deux fois : que rend-il ?',
			en: '`book.tags.count()` on a book carrying the same tag added twice: what does it return?'
		},
		['1 : la table de jointure est unique sur la paire', '2 : deux lignes ont été ajoutées', '0 : le doublon annule', 'Une erreur au second `add`'],
		0,
		{
			fr: 'La table de jointure a une contrainte d’unicité sur `(book_id, tag_id)` : le second `add` est sans effet, sans erreur.',
			en: 'The join table has a unique constraint on `(book_id, tag_id)`: the second `add` has no effect, without an error.'
		}
	)
];
