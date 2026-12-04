import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Auteur d’un livre', en: 'Author of a book' },
		signature: 'def author_name(pk):',
		prompt: {
			fr: 'Rends le nom de l’auteur du livre dont la clé est `pk`.',
			en: 'Return the name of the author of the book whose key is `pk`.'
		},
		examples: [
			['author_name(1)', "'Calvino'"],
			['author_name(5)', "'Maalouf'"]
		],
		solution: "return Book.objects.get(pk=pk).author.name",
		hints: [
			{
				fr: 'Le nom est sur l’auteur, pas sur le livre : il faut traverser la clé étrangère une fois le livre obtenu.',
				en: 'The name sits on the author, not the book: cross the foreign key once the book is fetched.'
			},
			{
				fr: '`book.author` rend un objet `Author`, qui porte le champ `name`.',
				en: '`book.author` returns an `Author` object, which carries the `name` field.'
			}
		],
		why: {
			fr: 'Ce code coûte deux requêtes : une pour le livre, une pour l’auteur — `select_related("author")` les fusionnerait en une jointure.',
			en: 'This code costs two queries: one for the book, one for the author — `select_related("author")` would merge them into a single join.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Titres d’un tag', en: 'Titles of a tag' },
		signature: 'def titles_of_tag(name):',
		prompt: {
			fr: 'Rends la liste des titres qui portent le tag `name`, dans l’ordre par défaut du modèle.',
			en: 'Return the list of titles carrying the tag `name`, in the model’s default order.'
		},
		examples: [
			['titles_of_tag("sf")', "['La Main gauche de la nuit', 'Les Dépossédés']"],
			['titles_of_tag("inconnu")', '[]']
		],
		solution:
			"return list(Book.objects.filter(tags__name=name).values_list('title', flat=True))",
		hints: [
			{
				fr: 'Un many-to-many se filtre depuis le livre, en traversant le nom de la relation.',
				en: 'A many-to-many is filtered from the book, crossing the relation name.'
			},
			{
				fr: '`tags__name` est un chemin de lookup : la jointure vers `shop_tag` est faite par le SQL.',
				en: '`tags__name` is a lookup path: the join to `shop_tag` is made by the SQL.'
			}
		],
		why: {
			fr: 'Filtrer sur un seul nom de tag ne duplique pas les livres ; avec `tags__name__in=[...]` ou un autre tag, un livre à deux tags correspondants compterait deux fois.',
			en: 'Filtering on a single tag name does not duplicate books; with `tags__name__in=[...]` or another tag, a book with two matching tags would count twice.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Livres par éditeur', en: 'Books per publisher' },
		signature: 'def books_per_publisher():',
		prompt: {
			fr: 'Rends la liste triée des couples `(nom d’éditeur, nombre de livres)`, la chaîne vide tenant la place d’un livre sans éditeur.',
			en: 'Return the sorted list of `(publisher name, number of books)` pairs, the empty string standing in for a book without a publisher.'
		},
		examples: [
			['books_per_publisher()', "[('', 1), ('Gallimard', 2), ('Le Livre de Poche', 3)]"],
			['books_per_publisher()[0]', "('', 1)"]
		],
		solution:
			"rows = Book.objects.values('publisher__name').annotate(count=Count('id'))\nreturn sorted((row['publisher__name'] or '', row['count']) for row in rows)",
		hints: [
			{
				fr: 'Un regroupement se demande à la base : `values()` choisit la clé, `annotate()` compte les lignes de chaque groupe.',
				en: 'A grouping is asked from the database: `values()` picks the key, `annotate()` counts the rows of each group.'
			},
			{
				fr: '`Count(\'id\')` plutôt que `Count(\'*\')`, et `or \'\'` donne un nom triable au groupe `NULL`.',
				en: '`Count(\'id\')` rather than `Count(\'*\')`, and `or \'\'` gives the `NULL` group a sortable name.'
			}
		],
		why: {
			fr: '`values(...).annotate(...)` groupe, alors que `annotate(...).values(...)` aurait annoté chaque ligne : l’ordre des deux appels change le SQL.',
			en: '`values(...).annotate(...)` groups, while `annotate(...).values(...)` would have annotated every row: the order of the two calls changes the SQL.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Compter les requêtes N+1', en: 'Counting N+1 queries' },
		signature: 'def author_queries(joined):',
		setup: ['from django.test.utils import CaptureQueriesContext'],
		prompt: {
			fr: 'Parcours tous les livres en lisant le nom de leur auteur ; avec `joined` vrai, charge les auteurs d’avance. Rends le nombre de requêtes SQL envoyées.',
			en: 'Walk every book reading its author’s name; with `joined` true, load the authors ahead of time. Return the number of SQL queries sent.'
		},
		examples: [
			['author_queries(False)', '7'],
			['author_queries(True)', '1']
		],
		solution:
			"with CaptureQueriesContext(connection) as captured:\n    books = Book.objects.select_related('author') if joined else Book.objects.all()\n    [book.author.name for book in books]\nreturn len(captured.captured_queries)",
		hints: [
			{
				fr: 'Le compteur doit entourer à la fois la construction du queryset et la boucle qui lit la relation.',
				en: 'The counter has to wrap both the queryset construction and the loop reading the relation.'
			},
			{
				fr: '`select_related(\'author\')` remplace le N+1 par une jointure ; `CaptureQueriesContext` donne le nombre de requêtes.',
				en: '`select_related(\'author\')` replaces N+1 with a join; `CaptureQueriesContext` gives the query count.'
			}
		],
		why: {
			fr: 'Sans jointure, chaque `book.author` est une requête de plus (1 + 6) ; `select_related` ramène l’auteur dans la même ligne, donc une seule requête — c’est le N+1, mesuré.',
			en: 'Without a join, every `book.author` is one more query (1 + 6); `select_related` brings the author back in the same row, so a single query — that is N+1, measured.'
		}
	})
];
