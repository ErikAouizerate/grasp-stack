import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Un titre contient « nuit » en minuscules. Que trouve `filter(title__contains="NUIT")` sur sqlite ?',
			en: 'A title contains “nuit” in lowercase. What does `filter(title__contains="NUIT")` find on sqlite?'
		},
		[
			{ fr: 'La ligne : le `LIKE` de sqlite ignore la casse ASCII', en: 'The row: sqlite’s `LIKE` ignores ASCII case' },
			{ fr: 'Rien : `__contains` est sensible à la casse', en: 'Nothing: `__contains` is case-sensitive' },
			{ fr: 'Une erreur de collation', en: 'A collation error' },
			{ fr: 'La ligne, mais seulement avec `__icontains`', en: 'The row, but only with `__icontains`' }
		],
		0,
		{
			fr: '`__contains` compile en `LIKE`, et le `LIKE` de sqlite est insensible à la casse pour l’ASCII : le même code sur PostgreSQL ne trouve rien.',
			en: '`__contains` compiles to `LIKE`, and sqlite’s `LIKE` is case-insensitive for ASCII: the same code on PostgreSQL finds nothing.'
		}
	),
	q(
		'facile',
		{
			fr: '`filter(pk__in=[])` : quel est le résultat ?',
			en: '`filter(pk__in=[])`: what is the result?'
		},
		[
			{ fr: 'Un queryset vide, sans erreur', en: 'An empty queryset, without an error' },
			{ fr: 'Toutes les lignes : la liste est ignorée', en: 'Every row: the list is ignored' },
			{ fr: '`ValueError`', en: '`ValueError`' },
			{ fr: '`OperationalError` : `IN ()` est invalide', en: '`OperationalError`: `IN ()` is invalid' }
		],
		0,
		{
			fr: 'Django compile une liste vide en condition toujours fausse : la requête part, ne rend rien, et c’est souvent ce qu’on veut après un formulaire sans sélection.',
			en: 'Django compiles an empty list into an always-false condition: the query runs, returns nothing, which is usually what a form with no selection wants.'
		}
	),
	q(
		'facile',
		{
			fr: 'Sur un `IntegerField(null=True)`, quelle différence entre `filter(birth_year=None)` et `filter(birth_year__isnull=True)` ?',
			en: 'On an `IntegerField(null=True)`, what differs between `filter(birth_year=None)` and `filter(birth_year__isnull=True)`?'
		},
		[
			{ fr: 'Aucune : `=None` est traduit en `IS NULL`', en: 'None: `=None` is translated into `IS NULL`' },
			{ fr: '`=None` ne trouve rien, `IS NULL` trouve les lignes', en: '`=None` finds nothing, `IS NULL` finds the rows' },
			{ fr: '`=None` lève une exception', en: '`=None` raises an exception' },
			{ fr: '`IS NULL` ne marche que sur un champ texte', en: '`IS NULL` only works on a text field' }
		],
		0,
		{
			fr: 'L’ORM traduit la comparaison avec `None` en `IS NULL` : les deux écritures envoient le même SQL, et `__isnull=False` reste plus lisible.',
			en: 'The ORM turns a comparison with `None` into `IS NULL`: both spellings send the same SQL, and `__isnull=False` reads better.'
		}
	),
	q(
		'moyen',
		{
			fr: '`exclude(a=1, b=2)` et `exclude(a=1).exclude(b=2)` : quelle est la différence ?',
			en: '`exclude(a=1, b=2)` and `exclude(a=1).exclude(b=2)`: what differs?'
		},
		[
			{ fr: 'Le premier exclut « a et b », le second exclut deux fois', en: 'The first excludes “a and b”, the second excludes twice' },
			{ fr: 'Aucune, les deux envoient le même SQL', en: 'None, both send the same SQL' },
			{ fr: 'Le premier est un `OR`, le second un `AND`', en: 'The first is an `OR`, the second an `AND`' },
			{ fr: 'Le second est refusé : `exclude` ne se chaîne pas', en: 'The second is refused: `exclude` does not chain' }
		],
		0,
		{
			fr: 'Les arguments d’un `exclude` sont mis en commun dans une seule négation (`NOT (a AND b)`) ; deux `exclude` chaînés en font deux (`NOT a AND NOT b`).',
			en: 'A single `exclude`’s arguments share one negation (`NOT (a AND b)`); two chained `exclude` calls make two (`NOT a AND NOT b`).'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un livre porte les tags `sf` et `classique`. Que rend `Book.objects.filter(tags__name="sf", tags__name__startswith="class")` ?',
			en: 'A book carries the `sf` and `classique` tags. What does `Book.objects.filter(tags__name="sf", tags__name__startswith="class")` return?'
		},
		[
			{ fr: 'Rien : la même jointure ne peut pas porter les deux valeurs', en: 'Nothing: the same join cannot hold both values' },
			{ fr: 'Le livre qui porte les deux tags', en: 'The book carrying both tags' },
			{ fr: 'Les livres qui portent l’un ou l’autre', en: 'The books carrying either one' },
			{ fr: 'Une erreur : deux conditions sur une même relation', en: 'An error: two conditions on one relation' }
		],
		0,
		{
			fr: 'Les arguments d’un même `filter` partagent une jointure : chaque ligne de `shop_tag` doit satisfaire les deux conditions. Deux `filter` chaînés font deux jointures, et trouvent le livre.',
			en: 'The arguments of one `filter` share a join: each `shop_tag` row must satisfy both conditions. Two chained `filter` calls make two joins and find the book.'
		}
	),
	q(
		'moyen',
		{
			fr: '`filter(price__gt=F("pages") / 100)` : à quoi sert `F` ici ?',
			en: '`filter(price__gt=F("pages") / 100)`: what is `F` for here?'
		},
		[
			{ fr: 'À comparer deux colonnes dans le SQL, sans les ramener en Python', en: 'To compare two columns in the SQL, without bringing them back to Python' },
			{ fr: 'À formater un nombre en chaîne', en: 'To format a number as a string' },
			{ fr: 'À forcer le cache du queryset', en: 'To force the queryset cache' },
			{ fr: 'À créer un champ calculé en base', en: 'To create a computed column in the database' }
		],
		0,
		{
			fr: '`F` désigne une colonne dans l’expression : la comparaison se fait entièrement en base, colonne contre colonne, sans boucle Python.',
			en: '`F` names a column inside the expression: the comparison happens entirely in the database, column against column, with no Python loop.'
		}
	),
	q(
		'facile',
		{
			fr: 'Quelle écriture trouve un titre qui *commence* par « Les » ?',
			en: 'Which spelling finds a title that *starts with* “Les”?'
		},
		['title__startswith="Les"', 'title__contains="Les"', 'title__istartswith="Les"', 'title__like="Les%"'],
		0,
		{
			fr: '`__startswith` compile en `LIKE "Les%"` ; `__istartswith` fait la même chose sans la casse, et `__like` n’existe pas.',
			en: '`__startswith` compiles to `LIKE "Les%"`; `__istartswith` does the same ignoring case, and `__like` does not exist.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`filter(published_on__range=(date(1972, 1, 1), date(1986, 12, 31)))` : les bornes sont-elles incluses ?',
			en: '`filter(published_on__range=(date(1972, 1, 1), date(1986, 12, 31)))`: are the bounds included?'
		},
		[
			{ fr: 'Oui, c’est un `BETWEEN` inclusif', en: 'Yes, it is an inclusive `BETWEEN`' },
			{ fr: 'Non, les bornes sont exclues', en: 'No, the bounds are excluded' },
			{ fr: 'La borne basse seulement', en: 'The lower bound only' },
			{ fr: 'Cela dépend du moteur', en: 'It depends on the engine' }
		],
		0,
		{
			fr: '`__range` est un `BETWEEN` : les deux bornes comptent, et sur un `DateTimeField` la borne haute est minuit — d’où les résultats manquants en fin de journée.',
			en: '`__range` is a `BETWEEN`: both bounds count, and on a `DateTimeField` the upper bound is midnight — hence the rows missing at the end of the day.'
		}
	),
	q(
		'moyen',
		{
			fr: '`filter(title__contains="100%")` sur un titre qui contient littéralement `100%` : que se passe-t-il ?',
			en: '`filter(title__contains="100%")` on a title literally holding `100%`: what happens?'
		},
		[
			{ fr: 'La ligne est trouvée : Django échappe le `%` du motif', en: 'The row is found: Django escapes the `%` in the pattern' },
			{ fr: 'Toutes les lignes sont trouvées : `%` est un joker', en: 'Every row is found: `%` is a wildcard' },
			{ fr: '`ValueError` : un `%` doit être doublé', en: '`ValueError`: a `%` has to be doubled' },
			{ fr: 'La requête ne rend rien, `%` cassant le `LIKE`', en: 'The query returns nothing, `%` breaking the `LIKE`' }
		],
		0,
		{
			fr: 'L’ORM échappe lui-même les jokers de `LIKE` dans la valeur : `%` et `_` sont cherchés tels quels, sans que la valeur ait à s’en occuper.',
			en: 'The ORM escapes `LIKE` wildcards inside the value: `%` and `_` are matched literally, without the caller doing anything.'
		}
	),
	q(
		'difficile',
		{
			fr: '`Q(a=1) & Q(b=2) | Q(c=3)` : comment les opérateurs se groupent-ils ?',
			en: '`Q(a=1) & Q(b=2) | Q(c=3)`: how do the operators group?'
		},
		[
			{ fr: '`(a ET b) OU c` : `&` lie plus fort que `|`', en: '`(a AND b) OR c`: `&` binds tighter than `|`' },
			{ fr: '`a ET (b OU c)`', en: '`a AND (b OR c)`' },
			{ fr: '`a OU b OU c`', en: '`a OR b OR c`' },
			{ fr: '`TypeError` : il faut des parenthèses', en: '`TypeError`: parentheses are required' }
		],
		0,
		{
			fr: '`&` et `|` gardent la priorité de Python : `&` passe avant `|`, et une intention différente s’écrit avec des parenthèses explicites.',
			en: '`&` and `|` keep Python’s precedence: `&` runs before `|`, and a different intent is written with explicit parentheses.'
		}
	),
	q(
		'facile',
		{
			fr: '`filter(title__iexact="les villes invisibles")` : que trouve-t-il ?',
			en: '`filter(title__iexact="les villes invisibles")`: what does it find?'
		},
		[
			{ fr: 'Le livre « Les Villes invisibles », casse ignorée', en: 'The book “Les Villes invisibles”, case ignored' },
			{ fr: 'Rien : le titre réel a des majuscules', en: 'Nothing: the real title has capitals' },
			{ fr: 'Tous les livres qui contiennent ce texte', en: 'Every book containing that text' },
			{ fr: '`ValueError` : `iexact` n’existe pas', en: '`ValueError`: `iexact` does not exist' }
		],
		0,
		{
			fr: '`iexact` est l’égalité insensible à la casse, `icontains` la recherche insensible à la casse : les deux paires se lisent par leur préfixe `i`.',
			en: '`iexact` is case-insensitive equality, `icontains` case-insensitive search: both pairs read through their `i` prefix.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un livre porte trois tags, dont `sf`. Que vaut `Book.objects.filter(tags__name="sf").count()` pour ce livre ?',
			en: 'A book carries three tags, including `sf`. What is `Book.objects.filter(tags__name="sf").count()` for that book?'
		},
		[
			{ fr: '1 : la jointure ne rend que le tag qui correspond', en: '1: the join only returns the matching tag' },
			{ fr: '3 : le livre compte une fois par tag', en: '3: the book counts once per tag' },
			{ fr: '0 : un `count()` ne traverse pas une relation', en: '0: `count()` does not cross a relation' },
			{ fr: '`FieldError` : `count()` refuse un many-to-many', en: '`FieldError`: `count()` refuses a many-to-many' }
		],
		0,
		{
			fr: 'La jointure ne duplique que si plusieurs tags correspondent au filtre : filtrer sur un seul nom rend une ligne par livre, ce qui n’est plus vrai avec `tags__name__in=[...]`.',
			en: 'The join only duplicates when several tags match the filter: filtering on a single name returns one row per book, which no longer holds with `tags__name__in=[...]`.'
		}
	)
];
