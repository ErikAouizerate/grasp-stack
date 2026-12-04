import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Total des pages', en: 'Page total' },
		signature: 'def page_total(in_print_only=False):',
		prompt: {
			fr: 'Rends la somme des pages de tous les livres, et seulement de ceux qui sont en stock quand `in_print_only` est vrai.',
			en: 'Return the sum of every book’s pages, and only the in-stock ones when `in_print_only` is true.'
		},
		examples: [
			['page_total()', '2100'],
			['page_total(True)', '1812']
		],
		solution:
			"books = Book.objects.filter(in_print=True) if in_print_only else Book.objects.all()\nreturn books.aggregate(total=Sum('pages'))['total']",
		hints: [
			{
				fr: 'Un agrégat se calcule en base : une seule ligne à rendre, pas une boucle Python sur les objets.',
				en: 'An aggregate is computed by the database: one value to return, not a Python loop over rows.'
			},
			{
				fr: '`QuerySet.aggregate()` rend un dict ; `Sum` vient de `django.db.models`.',
				en: '`QuerySet.aggregate()` returns a dict; `Sum` comes from `django.db.models`.'
			}
		],
		why: {
			fr: '`aggregate()` ferme la requête sur une valeur ; `annotate()` aurait ajouté une colonne par ligne, ce qui n’est pas la même question.',
			en: '`aggregate()` closes the query on a single value; `annotate()` would have added a column per row, which is a different question.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Titres d’un auteur', en: 'Titles of an author' },
		signature: 'def titles_by_author(name):',
		prompt: {
			fr: 'Rends la liste des titres écrits par l’auteur nommé `name`, dans l’ordre où le modèle les rend.',
			en: 'Return the list of titles written by the author named `name`, in the order the model returns them.'
		},
		examples: [
			['titles_by_author("Le Guin")', "['La Main gauche de la nuit', 'Les Dépossédés']"],
			['titles_by_author("Personne")', '[]']
		],
		solution:
			"return list(Book.objects.filter(author__name=name).values_list('title', flat=True))",
		hints: [
			{
				fr: 'On filtre à travers la clé étrangère avec un lookup, et on ne remonte que les titres.',
				en: 'Filter across the foreign key with a lookup, and bring back nothing but the titles.'
			},
			{
				fr: '`values_list(\'title\', flat=True)` rend des tuples à un élément, `flat=True` les aplatit — et il faut évaluer le queryset pour obtenir une liste.',
				en: '`values_list(\'title\', flat=True)` collapses the rows to single values — and the queryset has to be evaluated to become a list.'
			}
		],
		why: {
			fr: 'Aucun `order_by()` n’est nécessaire : `Meta.ordering` trie déjà par titre, et un auteur sans livre rend une liste vide, pas une exception.',
			en: 'No `order_by()` is needed: `Meta.ordering` already sorts by title, and an author with no book returns an empty list, not an exception.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Prix d’un livre', en: 'Price of a book' },
		signature: 'def price_of(pk):',
		prompt: {
			fr: 'Rends le prix du livre dont la clé est `pk`, tel que le champ le rend — et laisse l’exception parler quand il n’existe pas.',
			en: 'Return the price of the book whose key is `pk`, as the field returns it — and let the exception speak when it does not exist.'
		},
		examples: [
			['price_of(2)', "Decimal('8.90')"],
			['price_of(99)', 'DoesNotExist']
		],
		solution: 'return Book.objects.get(pk=pk).price',
		hints: [
			{
				fr: 'Une clé primaire se cherche avec `pk`, et `get()` lève quand la ligne manque : rien à attraper.',
				en: 'A primary key is looked up with `pk`, and `get()` raises when the row is missing: nothing to catch.'
			},
			{
				fr: 'Le prix sort en `Decimal` : le rendre tel quel, sans `float()` ni `str()`.',
				en: 'The price comes back as a `Decimal`: return it as is, without `float()` or `str()`.'
			}
		],
		why: {
			fr: '`get()` lève `Book.DoesNotExist` sur zéro ligne et `MultipleObjectsReturned` sur plusieurs : c’est `pk` qui garantit ici qu’il y en a au plus une.',
			en: '`get()` raises `Book.DoesNotExist` on zero rows and `MultipleObjectsReturned` on several: `pk` is what guarantees at most one here.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Valider avant d’écrire', en: 'Validate before writing' },
		signature: 'def invalid_fields(title):',
		setup: ['from django.core.exceptions import ValidationError'],
		prompt: {
			fr: 'Construis un `Book` en mémoire avec ce `title` et des valeurs valides ailleurs, passe-le à `full_clean()`, et rends la liste triée des noms de champs refusés. Rends `[]` quand tout passe.',
			en: 'Build a `Book` in memory with that `title` and valid values elsewhere, run `full_clean()` on it, and return the sorted list of rejected field names. Return `[]` when everything passes.'
		},
		examples: [
			['invalid_fields("")', "['title']"],
			['invalid_fields("Un titre correct")', '[]']
		],
		solution:
			"book = Book(\n    title=title,\n    pages=0,\n    price=Decimal('0.00'),\n    published_on=date(2020, 1, 1),\n    author=Author.objects.first(),\n)\ntry:\n    book.full_clean()\nexcept ValidationError as exc:\n    return sorted(exc.message_dict)\nreturn []",
		hints: [
			{
				fr: '`full_clean()` ne s’arrête pas au premier champ : il collecte, puis lève une exception qui porte le détail par champ.',
				en: '`full_clean()` does not stop at the first field: it collects, then raises an exception carrying the detail per field.'
			},
			{
				fr: 'L’exception expose `message_dict` (un dict champ → messages) : ses clés sont les noms refusés.',
				en: 'The exception exposes `message_dict` (field → messages): its keys are the rejected names.'
			}
		],
		why: {
			fr: 'Rien de tout cela ne se produit dans `save()` : `full_clean()` est la seule porte qui applique `blank=False` et `max_length`, et elle ne s’ouvre que si on l’appelle.',
			en: 'None of this happens in `save()`: `full_clean()` is the only door that enforces `blank=False` and `max_length`, and it opens only when called.'
		}
	})
];
