import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Compter les livres', en: 'Count the books' },
		signature: 'def count_books():',
		prompt: {
			fr: 'Rends le nombre de livres, sans charger les objets en Python.',
			en: 'Return the number of books, without loading the objects in Python.'
		},
		examples: [
			['count_books()', '6'],
			['Book.objects.filter(pages__gt=400).count()', '1']
		],
		solution: 'return Book.objects.count()',
		hints: [
			{
				fr: 'Un nombre existe en base : le compter en Python signifie charger les lignes pour rien.',
				en: 'A number exists in the database: counting in Python means loading rows for nothing.'
			},
			{
				fr: 'Le manager porte `count()`, qui envoie un `SELECT COUNT(*)`.',
				en: 'The manager carries `count()`, which sends a `SELECT COUNT(*)`.'
			}
		],
		why: {
			fr: '`count()` ne passe pas par le cache du queryset : il repart en base à chaque appel, alors que `len()` après une évaluation ne coûte plus rien.',
			en: '`count()` does not read the queryset cache: it goes back to the database on every call, while `len()` after an evaluation costs nothing more.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Une page de titres', en: 'A page of titles' },
		signature: 'def titles_page(start, stop):',
		prompt: {
			fr: 'Rends la liste des titres de la tranche `[start:stop]`, dans l’ordre par défaut du modèle — sans charger plus de lignes que demandé.',
			en: 'Return the list of titles for the `[start:stop]` slice, in the model’s default order — without loading more rows than asked.'
		},
		examples: [
			[
				'titles_page(0, 2)',
				"['La Main gauche de la nuit', 'Les Dépossédés']"
			],
			['titles_page(6, 8)', '[]']
		],
		solution: "return list(Book.objects.values_list('title', flat=True)[start:stop])",
		hints: [
			{
				fr: 'Le découpage d’un queryset devient `LIMIT/OFFSET` : il doit rester un queryset, donc `list()` vient après.',
				en: 'Slicing a queryset becomes `LIMIT/OFFSET`: it has to stay a queryset, so `list()` comes after.'
			},
			{
				fr: '`values_list(\'title\', flat=True)` remonte une seule colonne, et le slice `[start:stop]` la borne.',
				en: '`values_list(\'title\', flat=True)` brings back a single column, and the `[start:stop]` slice bounds it.'
			}
		],
		why: {
			fr: 'Une tranche est paresseuse et bornée : hors bornes elle rend une liste vide, sans erreur, ce que `[6]` ne ferait pas.',
			en: 'A slice is lazy and bounded: out of range it returns an empty list, without an error, which `[6]` would not do.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Des dicts, pas des objets', en: 'Dicts, not objects' },
		signature: 'def title_rows():',
		prompt: {
			fr: 'Rends les deux premières lignes sous forme de dicts `{"title": …, "pages": …}`, dans l’ordre par défaut du modèle.',
			en: 'Return the first two rows as `{"title": …, "pages": …}` dicts, in the model’s default order.'
		},
		examples: [
			[
				'title_rows()',
				"[{'title': 'La Main gauche de la nuit', 'pages': 372}, {'title': 'Les Dépossédés', 'pages': 384}]"
			],
			['len(title_rows())', '2']
		],
		solution: "return list(Book.objects.values('title', 'pages')[:2])",
		hints: [
			{
				fr: 'Un objet `Book` n’est pas un dict : c’est `values()` qui décrit chaque ligne en colonnes nommées.',
				en: 'A `Book` object is not a dict: `values()` is what describes each row as named columns.'
			},
			{
				fr: 'L’ordre des clés suit l’ordre des arguments de `values()`, et `[:2]` reste le `LIMIT`.',
				en: 'Key order follows the argument order of `values()`, and `[:2]` is still the `LIMIT`.'
			}
		],
		why: {
			fr: '`values()` court-circuite l’instanciation des modèles : les dicts sont plus légers, et ils ne portent que les colonnes demandées.',
			en: '`values()` skips model instantiation: dicts are lighter, and they carry only the columns asked for.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Paresse mesurée', en: 'Measured laziness' },
		signature: 'def queries_until_evaluated():',
		setup: ['from django.test.utils import CaptureQueriesContext'],
		prompt: {
			fr: 'Construis `Book.objects.all()`, mesure le nombre de requêtes SQL avant et après l’avoir affiché, et rends les deux nombres dans une liste.',
			en: 'Build `Book.objects.all()`, measure the number of SQL queries before and after printing it, and return both numbers in a list.'
		},
		examples: [
			['queries_until_evaluated()', '[0, 1]'],
			['queries_until_evaluated()[1] - queries_until_evaluated()[0]', '1']
		],
		solution:
			'with CaptureQueriesContext(connection) as captured:\n    queryset = Book.objects.all()\n    before = len(captured.captured_queries)\n    repr(queryset)\n    return [before, len(captured.captured_queries)]',
		hints: [
			{
				fr: 'Il faut un compteur de requêtes autour du code, et lire ce compteur deux fois, avant et après l’affichage.',
				en: 'You need a query counter around the code, read twice: before and after printing.'
			},
			{
				fr: '`CaptureQueriesContext(connection)` s’utilise en `with`, et expose `captured_queries`.',
				en: '`CaptureQueriesContext(connection)` is a context manager, and exposes `captured_queries`.'
			}
		],
		why: {
			fr: 'Le queryset est paresseux mais `repr()` l’évalue : le premier compte est zéro, le second un — la paresse est une promesse de timing, pas une absence de requête.',
			en: 'The queryset is lazy but `repr()` evaluates it: the first count is zero, the second one — laziness is a timing promise, not a missing query.'
		}
	})
];
