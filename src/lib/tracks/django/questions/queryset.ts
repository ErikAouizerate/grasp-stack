import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`qs = Book.objects.all()` puis `len(qs)`. Combien de requêtes SQL ce code a-t-il envoyées ?',
			en: '`qs = Book.objects.all()` then `len(qs)`. How many SQL queries did this code send?'
		},
		['Une', 'Zéro : `all()` n’en envoie aucune', 'Deux', 'Une par livre'],
		0,
		{
			fr: '`all()` ne fait que construire l’objet : c’est `len()` qui l’évalue, et il charge toutes les lignes pour les compter en Python.',
			en: '`all()` only builds the object: `len()` evaluates it, and it loads every row to count them in Python.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`Book.objects.all()` est assigné à une variable, sans être évalué. Que fait PostgreSQL à ce moment-là ?',
			en: '`Book.objects.all()` is assigned to a variable without being evaluated. What does PostgreSQL do at that moment?'
		},
		[
			{ fr: 'Rien : le queryset est paresseux tant qu’il n’est pas évalué', en: 'Nothing: the queryset stays lazy until it is evaluated' },
			{ fr: 'Il prépare la requête et la garde en cache', en: 'It prepares the query and caches it' },
			{ fr: 'Il compte les lignes pour dimensionner le résultat', en: 'It counts the rows to size the result' },
			{ fr: 'Il ouvre une transaction de lecture', en: 'It opens a read transaction' }
		],
		0,
		{
			fr: 'Un `QuerySet` décrit une requête, il ne la lance pas : itération, `len`, `list`, découpage ou `repr` déclenchent le SQL.',
			en: 'A `QuerySet` describes a query, it does not run it: iteration, `len`, `list`, slicing or `repr` trigger the SQL.'
		}
	),
	q(
		'facile',
		{
			fr: 'Un même queryset est passé deux fois à `len()`. Combien de requêtes au total ?',
			en: 'The same queryset is passed to `len()` twice. How many queries in total?'
		},
		['Une : le résultat est mis en cache sur le queryset', 'Deux', 'Zéro : `len` compte en mémoire', 'Une par tranche de 100 lignes'],
		0,
		{
			fr: 'Évaluer un queryset remplit `_result_cache` : la deuxième lecture d’un objet déjà évalué ne repart pas en base.',
			en: 'Evaluating a queryset fills its `_result_cache`: reading an already-evaluated object again does not go back to the database.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`Book.objects.all().count()` sur 6 livres. Que fait `count()` par rapport à `len()` ?',
			en: '`Book.objects.all().count()` on 6 books. What does `count()` do compared to `len()`?'
		},
		[
			{ fr: 'Un `SELECT COUNT(*)`, sans charger les objets', en: 'A `SELECT COUNT(*)`, without loading the objects' },
			{ fr: 'Il charge les 6 objets puis les compte', en: 'It loads the 6 objects then counts them' },
			{ fr: 'Il lit le cache du queryset', en: 'It reads the queryset cache' },
			{ fr: 'Il estime le nombre via les statistiques du moteur', en: 'It estimates the number via engine statistics' }
		],
		0,
		{
			fr: '`count()` part toujours en base, même sur un queryset déjà évalué : c’est le prix d’un chiffre à jour, contre le prix des objets.',
			en: '`count()` always goes to the database, even on an evaluated queryset: the price of an up-to-date number, against the price of the objects.'
		}
	),
	q(
		'moyen',
		{
			fr: '`if Book.objects.filter(pages__gt=1000):` dans une vue. Que fait cette condition ?',
			en: '`if Book.objects.filter(pages__gt=1000):` in a view. What does this condition do?'
		},
		[
			{ fr: 'Elle charge toutes les lignes correspondantes pour les rendre vraies', en: 'It loads every matching row to make itself true' },
			{ fr: 'Elle envoie un `SELECT 1 LIMIT 1`', en: 'It sends a `SELECT 1 LIMIT 1`' },
			{ fr: 'Elle est toujours vraie : un queryset est un objet', en: 'It is always true: a queryset is an object' },
			{ fr: 'Elle lève `TypeError`', en: 'It raises `TypeError`' }
		],
		0,
		{
			fr: '`bool(queryset)` évalue le queryset en entier : pour savoir s’il existe une ligne, c’est `exists()` qui répond sans charger les objets.',
			en: '`bool(queryset)` evaluates the whole queryset: to know whether a row exists, `exists()` answers without loading objects.'
		}
	),
	q(
		'facile',
		{
			fr: '`Book.objects.all()[0]` puis `Book.objects.all()[5]` : quel SQL part ?',
			en: '`Book.objects.all()[0]` then `Book.objects.all()[5]`: which SQL leaves?'
		},
		[
			{ fr: '`LIMIT 1`, puis `LIMIT 1 OFFSET 5`', en: '`LIMIT 1`, then `LIMIT 1 OFFSET 5`' },
			{ fr: '`SELECT *` complet deux fois', en: 'A full `SELECT *` twice' },
			{ fr: '`OFFSET 0` puis `OFFSET 5`, sans limite', en: '`OFFSET 0` then `OFFSET 5`, without a limit' },
			{ fr: 'Une erreur : un queryset ne s’indexe pas', en: 'An error: a queryset is not indexable' }
		],
		0,
		{
			fr: 'Un index positif devient `LIMIT/OFFSET` : l’index négatif, lui, est refusé, parce que le SQL ne sait pas compter depuis la fin sans tout lire.',
			en: 'A positive index becomes `LIMIT/OFFSET`: a negative index is refused, because SQL cannot count from the end without reading everything.'
		}
	),
	q(
		'facile',
		{
			fr: '`qs = Book.objects.all()` puis `qs.filter(in_print=True)` sans réaffecter. Que contient `qs` ensuite ?',
			en: '`qs = Book.objects.all()` then `qs.filter(in_print=True)` without reassigning. What does `qs` hold afterwards?'
		},
		[
			{ fr: 'Tous les livres : `filter()` rend un nouveau queryset', en: 'Every book: `filter()` returns a new queryset' },
			{ fr: 'Les livres en stock', en: 'The in-stock books' },
			{ fr: 'Rien : le queryset est invalidé', en: 'Nothing: the queryset is invalidated' },
			{ fr: 'Les livres en stock, mais seulement après évaluation', en: 'The in-stock books, but only after evaluation' }
		],
		0,
		{
			fr: 'Un queryset est immuable : chaque `filter`, `exclude` ou `order_by` construit un nouvel objet, et oublier de le récupérer laisse la requête d’origine.',
			en: 'A queryset is immutable: every `filter`, `exclude` or `order_by` builds a new object, and forgetting to keep it leaves the original query.'
		}
	),
	q(
		'difficile',
		{
			fr: '`qs = Book.objects.all(); list(qs); Book.objects.create(...); list(qs)`. Que contient le second `list` ?',
			en: '`qs = Book.objects.all(); list(qs); Book.objects.create(...); list(qs)`. What does the second `list` hold?'
		},
		[
			{ fr: 'Les 6 livres d’avant : le cache du queryset est déjà rempli', en: 'The 6 books from before: the queryset cache is already filled' },
			{ fr: 'Les 7 livres : la requête est rejouée', en: 'The 7 books: the query is replayed' },
			{ fr: 'Un mélange : seules les lignes modifiées sont rafraîchies', en: 'A mix: only changed rows are refreshed' },
			{ fr: 'Une erreur : un queryset évalué est figé par la base', en: 'An error: an evaluated queryset is frozen by the database' }
		],
		0,
		{
			fr: 'Le cache vit sur l’objet : un queryset réutilisé longtemps après son évaluation rend une photo, pas l’état courant — c’est la source de bien des listes périmées.',
			en: 'The cache lives on the object: a queryset reused long after evaluation returns a snapshot, not the current state — the source of many stale lists.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle différence entre `values_list(\'title\', flat=True)` et `values(\'title\')` ?',
			en: 'What differs between `values_list(\'title\', flat=True)` and `values(\'title\')`?'
		},
		[
			{ fr: 'Le premier rend des chaînes, le second des dicts', en: 'The first returns strings, the second dicts' },
			{ fr: 'Les deux rendent des tuples', en: 'Both return tuples' },
			{ fr: 'Le premier rend des lignes entières', en: 'The first returns whole rows' },
			{ fr: 'Les deux rendent le même objet, seul le nom change', en: 'Both return the same object, only the name differs' }
		],
		0,
		{
			fr: '`values()` décrit une ligne en dict (clé = nom de champ), `values_list` la décrit en tuple, et `flat=True` aplatit le tuple à un seul élément.',
			en: '`values()` describes a row as a dict (key = field name), `values_list` as a tuple, and `flat=True` flattens a one-element tuple.'
		}
	),
	q(
		'facile',
		{
			fr: 'Une f-string affiche un queryset non évalué : `f"j’ai {qs}"`. Que se passe-t-il ?',
			en: 'An f-string displays an unevaluated queryset: `f"I have {qs}"`. What happens?'
		},
		[
			{ fr: 'Le queryset est évalué : `repr` envoie la requête', en: 'The queryset is evaluated: `repr` sends the query' },
			{ fr: 'La f-string affiche l’objet sans requête', en: 'The f-string shows the object without a query' },
			{ fr: '`TypeError` : un queryset ne se formate pas', en: '`TypeError`: a queryset cannot be formatted' },
			{ fr: 'La f-string affiche les 6 lignes SQL de la requête', en: 'The f-string shows the 6 SQL rows of the query' }
		],
		0,
		{
			fr: '`repr(queryset)` exécute la requête pour lister les objets : un queryset affiché dans un log coûte une requête, même en `DEBUG=False`.',
			en: '`repr(queryset)` runs the query to list the objects: a queryset printed in a log costs a query, even with `DEBUG=False`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Book.objects.all()[:3].filter(in_print=True)` : que se passe-t-il ?',
			en: '`Book.objects.all()[:3].filter(in_print=True)`: what happens?'
		},
		[
			{ fr: '`TypeError` : on ne filtre pas un queryset découpé', en: '`TypeError`: a sliced queryset cannot be filtered' },
			{ fr: 'Les 3 premiers livres, filtrés', en: 'The first 3 books, filtered' },
			{ fr: 'Les livres en stock, limités à 3', en: 'The in-stock books, limited to 3' },
			{ fr: 'Une erreur SQL : `LIMIT` avant `WHERE`', en: 'An SQL error: `LIMIT` before `WHERE`' }
		],
		0,
		{
			fr: '`[:3]` fige la requête : `Cannot filter a query once a slice has been taken`. L’ordre correct est de filtrer, puis de découper.',
			en: '`[:3]` freezes the query: `Cannot filter a query once a slice has been taken`. The right order is to filter, then slice.'
		}
	),
	q(
		'moyen',
		{
			fr: '`qs = Book.objects.none()` : que rend `qs[0]` ?',
			en: '`qs = Book.objects.none()`: what does `qs[0]` return?'
		},
		['`IndexError`', '`None`', '`Book.DoesNotExist`', 'Une liste vide'],
		0,
		{
			fr: 'L’index d’un queryset suit les règles de Python, pas celles de `get()` : hors bornes, c’est `IndexError`, et `None` n’existe pas comme « pas de ligne ».',
			en: 'Indexing a queryset follows Python’s rules, not `get()`’s: out of range is `IndexError`, and `None` is not how “no row” is spelled.'
		}
	)
];
