import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Titres d’un pays', en: 'Titles from a country' },
		signature: 'def titles_of_country(code):',
		prompt: {
			fr: 'Rends la liste des titres dont l’auteur a ce pays (`code` à deux lettres), dans l’ordre par défaut du modèle.',
			en: 'Return the list of titles whose author has that country (two-letter `code`), in the model’s default order.'
		},
		examples: [
			[
				'titles_of_country("US")',
				"['La Main gauche de la nuit', 'Les Dépossédés']"
			],
			['titles_of_country("XX")', '[]']
		],
		solution:
			"return list(Book.objects.filter(author__country=code).values_list('title', flat=True))",
		hints: [
			{
				fr: 'Le pays est sur l’auteur, pas sur le livre : le filtre traverse la clé étrangère avec un double underscore.',
				en: 'The country sits on the author, not the book: the filter crosses the foreign key with a double underscore.'
			},
			{
				fr: '`author__country` est un champ exact : aucune méthode Python n’est nécessaire, un code inconnu rend une liste vide.',
				en: '`author__country` is an exact field lookup: no Python method needed, and an unknown code returns an empty list.'
			}
		],
		why: {
			fr: 'Un chemin de lookup suit les relations sans les charger : la jointure est faite en SQL, aucun objet `Author` n’est instancié.',
			en: 'A lookup path follows relations without loading them: the join happens in SQL and no `Author` object is instantiated.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Fenêtre de dates', en: 'Date window' },
		signature: 'def published_between(first, last):',
		prompt: {
			fr: 'Rends le nombre de livres publiés entre `first` et `last` (deux dates ISO, bornes incluses).',
			en: 'Return the number of books published between `first` and `last` (two ISO dates, bounds included).'
		},
		examples: [
			['published_between("1970-01-01", "1980-12-31")', '3'],
			['published_between("2000-01-01", "2001-12-31")', '0']
		],
		solution: 'return Book.objects.filter(published_on__range=(first, last)).count()',
		hints: [
			{
				fr: 'Une fenêtre se décrit avec un seul lookup de plage, pas deux comparaisons.',
				en: 'A window is described by a single range lookup, not two comparisons.'
			},
			{
				fr: '`__range` prend un tuple de deux bornes, et `DateField` convertit une chaîne ISO tout seul.',
				en: '`__range` takes a tuple of two bounds, and `DateField` converts an ISO string on its own.'
			}
		],
		why: {
			fr: '`__range` est un `BETWEEN` inclusif des deux côtés : la borne de fin compte, ce qui n’est plus vrai sur un `DateTimeField` à minuit.',
			en: '`__range` is a `BETWEEN` inclusive on both sides: the upper bound counts, which no longer holds on a `DateTimeField` at midnight.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Auteurs sans éditeur', en: 'Authors without a publisher' },
		signature: 'def authors_without_publisher():',
		prompt: {
			fr: 'Rends la liste triée des noms d’auteurs qui ont au moins un livre sans éditeur, sans doublon.',
			en: 'Return the sorted list of author names having at least one book without a publisher, without duplicates.'
		},
		examples: [
			['authors_without_publisher()', "['Maalouf']"],
			['len(authors_without_publisher())', '1']
		],
		solution:
			"return sorted(\n    set(\n        Book.objects.filter(publisher__isnull=True).values_list('author__name', flat=True)\n    )\n)",
		hints: [
			{
				fr: 'Un livre sans éditeur est un `NULL` en base, pas une chaîne vide : c’est le lookup d’absence qu’il faut.',
				en: 'A book without a publisher is a `NULL` in the database, not an empty string: you need the absence lookup.'
			},
			{
				fr: '`publisher__isnull=True`, puis `values_list(\'author__name\', flat=True)` ; un auteur peut avoir plusieurs livres sans éditeur, donc dédoublonne.',
				en: '`publisher__isnull=True`, then `values_list(\'author__name\', flat=True)`; an author may have several books without a publisher, so deduplicate.'
			}
		],
		why: {
			fr: '`__isnull` est le seul lookup qui parle du `NULL` : `=None` est traduit pareil, mais `=""` ne trouve jamais une colonne `NULL`.',
			en: '`__isnull` is the only lookup that talks about `NULL`: `=None` is translated the same way, but `=""` never finds a `NULL` column.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Recherche et casse', en: 'Search and case' },
		signature: 'def titles_containing(text):',
		prompt: {
			fr: 'Rends la liste des titres qui contiennent `text`, dans l’ordre par défaut du modèle, en passant par le lookup `__contains`.',
			en: 'Return the list of titles containing `text`, in the model’s default order, through the `__contains` lookup.'
		},
		examples: [
			[
				'titles_containing("nuit")',
				"['La Main gauche de la nuit', 'Si par une nuit d’hiver un voyageur']"
			],
			[
				'titles_containing("NUIT")',
				"['La Main gauche de la nuit', 'Si par une nuit d’hiver un voyageur']"
			]
		],
		solution:
			"return list(Book.objects.filter(title__contains=text).values_list('title', flat=True))",
		hints: [
			{
				fr: 'Aucun `lower()` n’est nécessaire : le lookup suffit, et c’est justement la question.',
				en: 'No `lower()` is needed: the lookup is enough, and that is the point.'
			},
			{
				fr: '`title__contains=text` compile en `LIKE`, que sqlite compare sans tenir compte de la casse ASCII.',
				en: '`title__contains=text` compiles to `LIKE`, which sqlite compares ignoring ASCII case.'
			}
		],
		why: {
			fr: 'Les deux exemples rendent la même liste parce que sqlite est insensible à la casse dans `LIKE` : sur PostgreSQL, le second rendrait une liste vide — le comportement dépend du moteur.',
			en: 'Both examples return the same list because sqlite ignores case in `LIKE`: on PostgreSQL the second would return an empty list — the behaviour depends on the engine.'
		}
	})
];
