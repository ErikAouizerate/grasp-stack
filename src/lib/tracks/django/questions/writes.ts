import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`Book.objects.create(title=…, pages=…)` envoie combien de requêtes ?',
			en: '`Book.objects.create(title=…, pages=…)` sends how many queries?'
		},
		['Une : un `INSERT`', 'Deux : un `SELECT` puis un `INSERT`', 'Aucune avant le `commit`', 'Une par champ'],
		0,
		{
			fr: '`create()` est un raccourci : il instancie puis appelle `save()`, et un objet neuf part en `INSERT` — sans transaction explicite, il est validé tout de suite.',
			en: '`create()` is a shortcut: it instantiates then calls `save()`, and a new object goes through `INSERT` — with no explicit transaction it is committed at once.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`book.save()` sur un objet inchangé : que fait Django ?',
			en: '`book.save()` on an unchanged object: what does Django do?'
		},
		[
			{ fr: 'Il écrit toutes les colonnes quand même', en: 'It writes every column anyway' },
			{ fr: 'Il ne fait rien : aucune colonne n’a changé', en: 'It does nothing: no column changed' },
			{ fr: 'Il lève `ValueError`', en: 'It raises `ValueError`' },
			{ fr: 'Il compare puis écrit seulement si besoin', en: 'It compares then writes only if needed' }
		],
		0,
		{
			fr: '`save()` ne calcule pas de diff : il envoie un `UPDATE` de toutes les colonnes, sauf si `update_fields` lui dit lesquelles.',
			en: '`save()` computes no diff: it sends an `UPDATE` of every column, unless `update_fields` tells it which ones.'
		}
	),
	q(
		'moyen',
		{
			fr: '`book.save(update_fields=["pages"])` : quelles colonnes sont écrites ?',
			en: '`book.save(update_fields=["pages"])`: which columns are written?'
		},
		[
			{ fr: '`pages` seulement, `updated_at` compris seulement s’il est listé', en: '`pages` only, `updated_at` included only if listed' },
			{ fr: 'Toutes les colonnes modifiées', en: 'Every modified column' },
			{ fr: '`pages` et les champs `auto_now`', en: '`pages` and the `auto_now` fields' },
			{ fr: '`pages`, et Django lève si rien n’a changé', en: '`pages`, and Django raises if nothing changed' }
		],
		0,
		{
			fr: '`update_fields` est une liste explicite : elle réduit l’`UPDATE` à ces colonnes, et un champ `auto_now` non listé garde son ancienne valeur.',
			en: '`update_fields` is an explicit list: it narrows the `UPDATE` to those columns, and an unlisted `auto_now` field keeps its old value.'
		}
	),
	q(
		'difficile',
		{
			fr: '`Book.objects.filter(pk=1).update(pages=10)` : que contourne cette écriture ?',
			en: '`Book.objects.filter(pk=1).update(pages=10)`: what does this write bypass?'
		},
		[
			{ fr: '`save()`, donc les signaux et les champs `auto_now`', en: '`save()`, hence signals and `auto_now` fields' },
			{ fr: 'Rien : `update` passe par `save()`', en: 'Nothing: `update` goes through `save()`' },
			{ fr: 'Seulement la validation', en: 'Validation only' },
			{ fr: 'Le `WHERE`, ce qui met toute la table à jour', en: 'The `WHERE`, which would update the whole table' }
		],
		0,
		{
			fr: '`update()` écrit un `UPDATE` direct, sans instancier les objets : les signaux `pre_save`/`post_save` ne partent pas et `auto_now` n’est pas recalculé.',
			en: '`update()` writes a direct `UPDATE` without instantiating objects: `pre_save`/`post_save` signals do not fire and `auto_now` is not recomputed.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Book.objects.bulk_create([...])` renvoie quoi ?',
			en: 'What does `Book.objects.bulk_create([...])` return?'
		},
		[
			{ fr: 'La liste des objets, clé primaire remplie', en: 'The list of objects, primary key filled in' },
			{ fr: 'Le nombre de lignes écrites', en: 'The number of written rows' },
			{ fr: '`None`', en: '`None`' },
			{ fr: 'Un queryset des objets créés', en: 'A queryset of the created objects' }
		],
		0,
		{
			fr: '`bulk_create` rend les objets qu’il a écrits : leur clé est remplie (moteur capable de renvoyer les identifiants), mais `save()` et les signaux n’ont pas tourné.',
			en: '`bulk_create` returns the objects it wrote: their key is filled in (on an engine able to return ids), but `save()` and signals never ran.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Tag.objects.get_or_create(name="sf")` sur un tag qui existe déjà : que rend-il ?',
			en: '`Tag.objects.get_or_create(name="sf")` on a tag that already exists: what does it return?'
		},
		['`(tag, False)`', '`tag`', '`(tag, True)`', '`None`'],
		0,
		{
			fr: 'Le couple `(objet, créé)` distingue les deux chemins : `False` vient du `SELECT` qui a trouvé la ligne, `True` de l’`INSERT` qui a réussi.',
			en: 'The `(object, created)` pair tells the two paths apart: `False` comes from the `SELECT` that found the row, `True` from the `INSERT` that succeeded.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`Tag.objects.update_or_create(name="sf", defaults={"label": "SF"})` : comment travaille-t-il ?',
			en: '`Tag.objects.update_or_create(name="sf", defaults={"label": "SF"})`: how does it work?'
		},
		[
			{ fr: 'Un `SELECT`, puis un `UPDATE` ou un `INSERT`', en: 'A `SELECT`, then an `UPDATE` or an `INSERT`' },
			{ fr: 'Un `INSERT … ON CONFLICT`', en: 'An `INSERT … ON CONFLICT`' },
			{ fr: 'Une seule requête, quelle que soit la suite', en: 'A single query, whatever comes next' },
			{ fr: 'Un `UPDATE` qui crée la ligne si elle manque', en: 'An `UPDATE` that creates the row when missing' }
		],
		0,
		{
			fr: '`update_or_create` fait un `get_or_create`, puis affecte `defaults` et appelle `save()` : au moins deux allers-retours, et une course possible entre les deux.',
			en: '`update_or_create` runs a `get_or_create`, then assigns `defaults` and calls `save()`: at least two round trips, and a possible race between them.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Dans `with transaction.atomic():`, une exception remonte hors du bloc. Que devient ce qui y a été écrit ?',
			en: 'Inside `with transaction.atomic():`, an exception leaves the block. What happens to what was written in it?'
		},
		[
			{ fr: 'Tout est annulé : le bloc est un point de reprise', en: 'Everything is rolled back: the block is a savepoint' },
			{ fr: 'Tout est validé, l’exception est indépendante', en: 'Everything is committed, the exception is unrelated' },
			{ fr: 'Seule la requête en cours est annulée', en: 'Only the current query is rolled back' },
			{ fr: 'Django valide puis rejoue l’exception', en: 'Django commits then re-raises the exception' }
		],
		0,
		{
			fr: '`atomic` annule le bloc entier quand une exception en sort : c’est la seule façon d’obtenir un « tout ou rien » sans écrire de SQL.',
			en: '`atomic` rolls back the whole block when an exception leaves it: that is the only way to get “all or nothing” without writing SQL.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Tu attrapes une exception *à l’intérieur* d’un bloc `atomic`, puis tu enchaînes une requête. Que se passe-t-il ?',
			en: 'You catch an exception *inside* an `atomic` block, then run another query. What happens?'
		},
		[
			{ fr: '`TransactionManagementError` : la transaction est cassée', en: '`TransactionManagementError`: the transaction is broken' },
			{ fr: 'La requête passe, l’erreur est ignorée', en: 'The query runs, the error is ignored' },
			{ fr: 'La requête passe sur un point de reprise implicite', en: 'The query runs on an implicit savepoint' },
			{ fr: 'Django relance l’exception d’origine', en: 'Django raises the original exception again' }
		],
		0,
		{
			fr: 'Dès qu’une requête échoue dans un bloc `atomic`, la connexion exige un rollback : catcher l’erreur sans sortir du bloc laisse une transaction inutilisable.',
			en: 'As soon as a query fails inside an `atomic` block, the connection requires a rollback: catching the error without leaving the block leaves an unusable transaction.'
		}
	),
	q(
		'difficile',
		{
			fr: '`Book.objects.select_for_update().get(pk=1)` sous sqlite : que fait le verrou ?',
			en: '`Book.objects.select_for_update().get(pk=1)` under sqlite: what does the lock do?'
		},
		[
			{ fr: 'Rien : sqlite n’a pas de verrou de ligne, la clause est ignorée', en: 'Nothing: sqlite has no row lock, the clause is ignored' },
			{ fr: 'Il verrouille la ligne jusqu’au `commit`', en: 'It locks the row until `commit`' },
			{ fr: 'Il lève `NotSupportedError`', en: 'It raises `NotSupportedError`' },
			{ fr: 'Il verrouille la table entière', en: 'It locks the whole table' }
		],
		0,
		{
			fr: '`select_for_update` exige une transaction et un moteur qui sait verrouiller une ligne : sqlite sérialise les écritures autrement, et la clause ne produit rien.',
			en: '`select_for_update` requires a transaction and an engine able to lock a row: sqlite serialises writes differently, and the clause produces nothing.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que rend `book.delete()` ?',
			en: 'What does `book.delete()` return?'
		},
		[
			{ fr: 'Un couple : le total supprimé et un dict par modèle', en: 'A pair: the total deleted and a dict per model' },
			{ fr: '`None`', en: '`None`' },
			{ fr: 'Le nombre de lignes supprimées, un entier nu', en: 'The number of deleted rows, a bare integer' },
			{ fr: 'Les objets supprimés', en: 'The deleted objects' }
		],
		0,
		{
			fr: '`delete()` rend `(total, {"shop.Book": 1, "shop.Tag": 0, ...})` : le détail par modèle compte ce que la cascade a emporté.',
			en: '`delete()` returns `(total, {"shop.Book": 1, "shop.Tag": 0, ...})`: the per-model detail counts what the cascade took with it.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Sur sqlite, `Book.objects.aggregate(Sum("price"))` sur six prix à deux décimales rend `Decimal(\'58.4000000000000\')`. Pourquoi ?',
			en: 'On sqlite, `Book.objects.aggregate(Sum("price"))` over six two-decimal prices returns `Decimal(\'58.4000000000000\')`. Why?'
		},
		[
			{ fr: 'La somme repasse par un `float` avant de redevenir un `Decimal`', en: 'The sum goes through a `float` before becoming a `Decimal` again' },
			{ fr: '`DecimalField` stocke plus de décimales que déclaré', en: '`DecimalField` stores more decimals than declared' },
			{ fr: 'Django arrondit mal au-delà de six lignes', en: 'Django rounds badly beyond six rows' },
			{ fr: '`Sum` additionne les prix en flottants puis tronque', en: '`Sum` adds the prices as floats then truncates' }
		],
		0,
		{
			fr: 'sqlite n’a pas de type décimal : l’agrégat rend un flottant, que Django reconvertit en `Decimal` — d’où les chiffres parasites, qu’un `quantize` aux décimales du champ fait disparaître.',
			en: 'sqlite has no decimal type: the aggregate returns a float, which Django converts back to `Decimal` — hence the spurious digits, which a `quantize` to the field’s decimals removes.'
		}
	),
	q(
		'moyen',
		{
			fr: '`Book.objects.filter(pk=1).update(pages=F("pages") + 10)` : quel est l’avantage sur `book.pages += 10; book.save()` ?',
			en: '`Book.objects.filter(pk=1).update(pages=F("pages") + 10)`: what is the advantage over `book.pages += 10; book.save()`?'
		},
		[
			{ fr: 'Le calcul se fait en base : aucun aller-retour, aucune valeur périmée écrasée', en: 'The computation happens in the database: no round trip, no stale value overwritten' },
			{ fr: 'Aucun : les deux envoient le même SQL', en: 'None: both send the same SQL' },
			{ fr: 'Il déclenche les signaux', en: 'It fires the signals' },
			{ fr: 'Il valide le champ', en: 'It validates the field' }
		],
		0,
		{
			fr: '`F` décrit une expression SQL : deux lecteurs concurrents s’additionnent au lieu de s’écraser, alors que `+=` en Python relit puis réécrit une valeur qui peut avoir bougé.',
			en: '`F` describes a SQL expression: two concurrent readers add up instead of overwriting each other, while a Python `+=` reads then writes back a value that may have moved.'
		}
	)
];
