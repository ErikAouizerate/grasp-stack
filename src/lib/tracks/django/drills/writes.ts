import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Prix total', en: 'Total price' },
		signature: 'def total_price(digits=2):',
		prompt: {
			fr: 'Rends la somme des prix de tous les livres en un seul aller-retour en base, arrondie à `digits` décimales et rendue sous forme de texte.',
			en: 'Return the sum of every book’s price in a single round trip to the database, rounded to `digits` decimals and returned as text.'
		},
		examples: [
			['total_price()', "'58.40'"],
			['total_price(0)', "'58'"]
		],
		solution:
			"total = Book.objects.aggregate(total=Sum('price'))['total']\nreturn str(total.quantize(Decimal(1).scaleb(-digits)))",
		hints: [
			{
				fr: 'La somme se calcule en SQL : la boucle Python ne donne ni le même type ni le même coût.',
				en: 'The sum is computed in SQL: a Python loop gives neither the same type nor the same cost.'
			},
			{
				fr: '`aggregate(total=Sum(\'price\'))` rend un dict dont la clé est le nom choisi.',
				en: '`aggregate(total=Sum(\'price\'))` returns a dict keyed by the name you chose.'
			}
		],
		why: {
			fr: 'Sur sqlite, la somme d’un `DecimalField` repasse par un `float` et rend `Decimal(\'58.4000000000000\')` : `quantize` remet le nombre à l’échelle du champ, sans quoi l’affichage traîne des chiffres faux.',
			en: 'On sqlite a `DecimalField` sum goes through a `float` and returns `Decimal(\'58.4000000000000\')`: `quantize` brings it back to the field’s scale, without which the output drags false digits along.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Hausse en une requête', en: 'Raise in one query' },
		signature: 'def raise_prices(factor):',
		prompt: {
			fr: 'Multiplie le prix de tous les livres par `factor` en une seule requête, et rends le nombre de lignes touchées.',
			en: 'Multiply every book’s price by `factor` in a single query, and return the number of touched rows.'
		},
		examples: [
			['raise_prices(Decimal("1.10"))', '6'],
			[
				'(raise_prices(Decimal("2")), str(Book.objects.get(pk=1).price))',
				"(6, '19.00')"
			]
		],
		solution: "return Book.objects.update(price=F('price') * factor)",
		hints: [
			{
				fr: 'Il y a une écriture de masse sur le manager : elle rend le nombre de lignes, et n’instancie aucun objet.',
				en: 'The manager carries a bulk write: it returns the row count and instantiates no object.'
			},
			{
				fr: '`update(price=F(\'price\') * factor)` calcule la nouvelle valeur en base, colonne contre valeur, et rend le nombre de lignes.',
				en: '`update(price=F(\'price\') * factor)` computes the new value in the database, column against value.'
			}
		],
		why: {
			fr: 'Le second exemple relit le livre dans la même transaction et voit la hausse : c’est le harnais qui rejoue chaque exemple à l’envers, pour qu’une écriture ne contamine pas le suivant.',
			en: 'The second example reads the book back inside the same transaction and sees the raise: the harness is what rolls each example back, so a write never leaks into the next one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Tag existant ou nouveau', en: 'Existing or new tag' },
		signature: 'def tag_state(name):',
		prompt: {
			fr: 'Crée le tag `name` s’il manque, récupère-le sinon, et rends le couple `(nom, créé)` — `créé` valant `True` seulement pour une création.',
			en: 'Create the tag `name` when missing, fetch it otherwise, and return the `(name, created)` pair — `created` being `True` only for a creation.'
		},
		examples: [
			['tag_state("sf")', "('sf', False)"],
			['tag_state("poesie")', "('poesie', True)"]
		],
		solution: "tag, created = Tag.objects.get_or_create(name=name)\nreturn tag.name, created",
		hints: [
			{
				fr: 'Le manager a une méthode qui fait le `SELECT` et l’`INSERT` en un appel, et qui dit lequel des deux a servi.',
				en: 'The manager has a method doing the `SELECT` and the `INSERT` in one call, and telling which of the two happened.'
			},
			{
				fr: '`get_or_create()` rend un couple : l’objet et le booléen de création, qu’il faut déballer.',
				en: '`get_or_create()` returns a pair: the object and the creation boolean, which have to be unpacked.'
			}
		],
		why: {
			fr: '`get_or_create` attrape l’`IntegrityError` d’un `UNIQUE` et refait le `get` : le booléen dit si cette ligne est née pendant l’appel, pas si elle existe.',
			en: '`get_or_create` catches the `IntegrityError` of a `UNIQUE` and runs the `get` again: the boolean says whether the row was born during the call, not whether it exists.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Transaction cassée', en: 'Broken transaction' },
		signature: 'def inner_catch(nested=False):',
		prompt: {
			fr: 'Ouvre un bloc `atomic` et provoque une violation d’unicité (le tag `sf` existe déjà) que tu attrapes à l’intérieur du bloc. Avec `nested` vrai, la violation se produit dans un `atomic()` imbriqué. Rends ensuite le nombre de livres, ou le nom de la classe de l’exception si la requête est refusée.',
			en: 'Open an `atomic` block and cause a uniqueness violation (the `sf` tag already exists) that you catch inside the block. With `nested` true, the violation happens inside a nested `atomic()`. Then return the number of books, or the name of the exception class if the query is refused.'
		},
		examples: [
			['inner_catch()', "'TransactionManagementError'"],
			['inner_catch(True)', '6']
		],
		solution:
			"with transaction.atomic():\n    try:\n        if nested:\n            with transaction.atomic():\n                Tag.objects.create(name='sf')\n        else:\n            Tag.objects.create(name='sf')\n    except IntegrityError:\n        pass\n    try:\n        return Book.objects.count()\n    except Exception as exc:\n        return type(exc).__name__\nreturn 0",
		hints: [
			{
				fr: 'Ce n’est pas l’exception Python qui casse la transaction, c’est l’erreur de la base : il faut une vraie violation de contrainte.',
				en: 'It is not the Python exception that breaks the transaction, it is the database error: you need a real constraint violation.'
			},
			{
				fr: 'Un `atomic()` imbriqué crée un point de reprise : la violation n’annule que le bloc intérieur, `type(exc).__name__` donne le nom cherché dans l’autre cas.',
				en: 'A nested `atomic()` creates a savepoint: the violation only rolls back the inner block; `type(exc).__name__` gives the name you want in the other case.'
			}
		],
		why: {
			fr: 'Une erreur SQL dans un bloc `atomic` marque la connexion comme à annuler : la requête suivante lève `TransactionManagementError` tant qu’on n’est pas sorti du bloc — le `atomic()` imbriqué est le point de reprise qui évite ça.',
			en: 'A SQL error inside an `atomic` block marks the connection as to-roll-back: the next query raises `TransactionManagementError` until the block is left — the nested `atomic()` is the savepoint that avoids it.'
		}
	})
];
