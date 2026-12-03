import { d } from './helpers.ts';

const signature = [
	'CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT);',
	'CREATE TABLE commandes (id INTEGER PRIMARY KEY, client INTEGER, total INTEGER);',
	"INSERT INTO clients VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cy');",
	'INSERT INTO commandes VALUES (10, 1, 100), (11, 1, 50), (12, 2, 30);'
].join('\n');

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Commandes par client', en: 'Orders per customer' },
		signature: signature,
		prompt: {
			fr: 'Le nombre de commandes de chaque client qui en a au moins une, par numéro de client croissant.',
			en: 'The number of orders for each customer that has at least one, by increasing customer id.'
		},
		examples: [
			['', '1|2\n2|1'],
			['INSERT INTO commandes VALUES (13, 3, NULL);', '1|2\n2|1\n3|1']
		],
		solution: 'SELECT client, count(*) FROM commandes GROUP BY client ORDER BY client;',
		hints: [
			{
				fr: 'Une ligne par client seulement, et un client sans commande ne doit pas apparaître dans le résultat.',
				en: 'One row per customer only, and a customer with no order must not appear in the result.'
			},
			{
				fr: '`count(*)` plutôt que `count(total)`, avec un `GROUP BY` sur la colonne de regroupement.',
				en: '`count(*)` rather than `count(total)`, with a `GROUP BY` on the grouping column.'
			}
		],
		why: {
			fr: '`GROUP BY` fait un groupe par valeur distincte, et `count(*)` compte les lignes du groupe — `count(total)` aurait ignoré la commande sans montant.',
			en: '`GROUP BY` builds one group per distinct value, and `count(*)` counts the rows of the group — `count(total)` would have skipped the order with no amount.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Le total par client', en: 'Total per customer' },
		signature: signature,
		prompt: {
			fr: 'La somme des montants par client, par numéro de client croissant.',
			en: 'The sum of the amounts per customer, by increasing customer id.'
		},
		examples: [
			['', '1|150\n2|30'],
			['INSERT INTO commandes VALUES (13, 3, NULL);', '1|150\n2|30\n3|NULL']
		],
		solution: 'SELECT client, sum(total) FROM commandes GROUP BY client ORDER BY client;',
		hints: [
			{
				fr: "Un total par client, sans faire disparaître celui dont les commandes n'ont pas de montant.",
				en: 'One total per customer, without losing the one whose orders carry no amount.'
			},
			{
				fr: "`sum(total)` avec `GROUP BY client` : la somme se calcule à l'intérieur de chaque groupe.",
				en: '`sum(total)` with `GROUP BY client`: the sum is computed inside each group.'
			}
		],
		why: {
			fr: '`sum` ignore les NULL : un client dont toutes les commandes sont sans montant a une somme NULL, pas 0.',
			en: '`sum` skips NULL: a customer whose orders all have no amount gets a NULL sum, not 0.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Les clients à plusieurs commandes', en: 'Customers with several orders' },
		signature: signature,
		prompt: {
			fr: "Le numéro des clients qui ont au moins deux commandes, dans l'ordre croissant.",
			en: 'The ids of the customers with at least two orders, in increasing order.'
		},
		examples: [
			['', '1'],
			['INSERT INTO commandes VALUES (13, 2, 30);', '1\n2']
		],
		solution: 'SELECT client FROM commandes GROUP BY client HAVING count(*) > 1 ORDER BY client;',
		hints: [
			{
				fr: "Le filtre porte sur un compte, pas sur une ligne : il ne peut s'appliquer qu'aux groupes formés.",
				en: 'The filter acts on a count, not a row: it can only apply to groups once they exist.'
			},
			{
				fr: "La clause qui filtre un agrégat s'appelle `HAVING` et se place après le `GROUP BY`.",
				en: 'The clause that filters an aggregate is called `HAVING` and sits after the `GROUP BY`.'
			}
		],
		why: {
			fr: "`WHERE` ne voit pas les groupes : c'est `HAVING` qui filtre sur `count(*)`, une fois les groupes formés.",
			en: '`WHERE` cannot see the groups: `HAVING` is what filters on `count(*)`, once the groups exist.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Le panier moyen', en: 'Average basket' },
		signature: signature,
		prompt: { fr: 'Le montant moyen des commandes.', en: 'The average amount of the orders.' },
		examples: [
			['', '60.0'],
			['INSERT INTO commandes VALUES (13, 3, 0);', '45.0']
		],
		solution: 'SELECT avg(total) FROM commandes;',
		hints: [
			{
				fr: 'Un seul nombre en sortie : une moyenne globale, sans regroupement par client.',
				en: 'A single number out: one global average, with no grouping by customer.'
			},
			{
				fr: '`avg(total)` fait le calcul en un appel, sans `sum` ni `count` à écrire.',
				en: '`avg(total)` does the computation in one call, with no `sum` or `count` to write.'
			}
		],
		why: {
			fr: '`avg` divise par le nombre de valeurs non NULL, mais un 0 est une valeur : il compte et il tire la moyenne vers le bas.',
			en: '`avg` divides by the number of non-NULL values, but a 0 is a value: it counts and it pulls the average down.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Les grosses commandes par client', en: 'Large orders per customer' },
		signature: signature,
		prompt: {
			fr: 'La somme des montants supérieurs à 40, par numéro de client croissant.',
			en: 'The sum of the amounts above 40, by increasing customer id.'
		},
		examples: [
			['', '1|150'],
			['INSERT INTO commandes VALUES (13, 2, 60);', '1|150\n2|60']
		],
		solution:
			'SELECT client, sum(total) FROM commandes WHERE total > 40 GROUP BY client ORDER BY client;',
		hints: [
			{
				fr: 'Écarte les commandes sous le seuil avant de totaliser, au lieu de filtrer les totaux obtenus.',
				en: 'Drop the orders below the threshold before totalling, instead of filtering the totals.'
			},
			{
				fr: '`WHERE total > 40` se place avant le `GROUP BY` ; `HAVING` ne verrait que les totaux.',
				en: '`WHERE total > 40` comes before the `GROUP BY`; `HAVING` would only see the totals.'
			}
		],
		why: {
			fr: "`WHERE` filtre les lignes avant l'agrégat : un client dont aucune commande ne dépasse 40 n'apparaît pas du tout.",
			en: '`WHERE` filters rows before the aggregate: a customer with no order above 40 does not appear at all.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Les clients sans montant inconnu', en: 'Customers with no unknown amount' },
		signature: signature,
		prompt: {
			fr: "Le numéro des clients dont toutes les commandes ont un montant connu, dans l'ordre croissant.",
			en: 'The ids of the customers whose orders all have a known amount, in increasing order.'
		},
		examples: [
			['', '1\n2'],
			['INSERT INTO commandes VALUES (13, 2, NULL);', '1']
		],
		solution:
			'SELECT client FROM commandes GROUP BY client HAVING count(*) = count(total) ORDER BY client;',
		hints: [
			{
				fr: 'Une seule commande sans montant suffit à écarter un client : le test porte sur le groupe entier.',
				en: 'One order with no amount is enough to rule a customer out: the test covers the whole group.'
			},
			{
				fr: 'La différence entre `count(*)` et `count(total)` se lit dans un `HAVING`, sans `IS NULL`.',
				en: 'The difference between `count(*)` and `count(total)` is read in a `HAVING`, with no `IS NULL`.'
			}
		],
		why: {
			fr: "Comparer `count(*)` à `count(colonne)` est le seul test qui repère les NULL d'un groupe, et il tient dans `HAVING`.",
			en: 'Comparing `count(*)` with `count(column)` is the only test that finds the NULLs of a group, and it fits in `HAVING`.'
		}
	})
];
