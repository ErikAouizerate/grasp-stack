import { d } from './helpers.ts';

const signature = [
	'CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT);',
	'CREATE TABLE commandes (id INTEGER PRIMARY KEY, client INTEGER, total INTEGER);',
	"INSERT INTO clients VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cy');",
	'INSERT INTO commandes VALUES (10, 1, 100), (11, 1, 50), (12, 2, 30);'
].join('\n');

export const drills = [
	d(
		'facile',
		{ fr: 'Commandes par client', en: 'Orders per customer' },
		signature,
		{ fr: 'Le nombre de commandes de chaque client qui en a au moins une, par numéro de client croissant.', en: 'The number of orders for each customer that has at least one, by increasing customer id.' },
		[
			['', '1|2\n2|1'],
			['INSERT INTO commandes VALUES (13, 3, NULL);', '1|2\n2|1\n3|1']
		],
		['SELECT', 'client', ',', 'count', '(', '*', ')', 'FROM', 'commandes', 'GROUP', 'BY', 'client', 'ORDER', 'BY', 'client', ';'],
		['WHERE', 'total', 'DISTINCT'],
		{ fr: '`GROUP BY` fait un groupe par valeur distincte, et `count(*)` compte les lignes du groupe — `count(total)` aurait ignoré la commande sans montant.', en: '`GROUP BY` builds one group per distinct value, and `count(*)` counts the rows of the group — `count(total)` would have skipped the order with no amount.' },
		'SELECT client, count(*) FROM commandes GROUP BY client ORDER BY client;'
	),
	d(
		'facile',
		{ fr: 'Le total par client', en: 'Total per customer' },
		signature,
		{ fr: 'La somme des montants par client, par numéro de client croissant.', en: 'The sum of the amounts per customer, by increasing customer id.' },
		[
			['', '1|150\n2|30'],
			['INSERT INTO commandes VALUES (13, 3, NULL);', '1|150\n2|30\n3|NULL']
		],
		['SELECT', 'client', ',', 'sum', '(', 'total', ')', 'FROM', 'commandes', 'GROUP', 'BY', 'client', 'ORDER', 'BY', 'client', ';'],
		['count', 'avg', 'WHERE'],
		{ fr: '`sum` ignore les NULL : un client dont toutes les commandes sont sans montant a une somme NULL, pas 0.', en: '`sum` skips NULL: a customer whose orders all have no amount gets a NULL sum, not 0.' },
		'SELECT client, sum(total) FROM commandes GROUP BY client ORDER BY client;'
	),
	d(
		'moyen',
		{ fr: 'Les clients à plusieurs commandes', en: 'Customers with several orders' },
		signature,
		{ fr: 'Le numéro des clients qui ont au moins deux commandes, dans l\'ordre croissant.', en: 'The ids of the customers with at least two orders, in increasing order.' },
		[
			['', '1'],
			['INSERT INTO commandes VALUES (13, 2, 30);', '1\n2']
		],
		['SELECT', 'client', 'FROM', 'commandes', 'GROUP', 'BY', 'client', 'HAVING', 'count', '(', '*', ')', '>', '1', 'ORDER', 'BY', 'client', ';'],
		['WHERE', 'sum', 'total'],
		{ fr: '`WHERE` ne voit pas les groupes : c\'est `HAVING` qui filtre sur `count(*)`, une fois les groupes formés.', en: '`WHERE` cannot see the groups: `HAVING` is what filters on `count(*)`, once the groups exist.' },
		'SELECT client FROM commandes GROUP BY client HAVING count(*) > 1 ORDER BY client;'
	),
	d(
		'moyen',
		{ fr: 'Le panier moyen', en: 'Average basket' },
		signature,
		{ fr: 'Le montant moyen des commandes.', en: 'The average amount of the orders.' },
		[
			['', '60.0'],
			['INSERT INTO commandes VALUES (13, 3, 0);', '45.0']
		],
		['SELECT', 'avg', '(', 'total', ')', 'FROM', 'commandes', ';'],
		['sum', 'count', 'DISTINCT'],
		{ fr: '`avg` divise par le nombre de valeurs non NULL, mais un 0 est une valeur : il compte et il tire la moyenne vers le bas.', en: '`avg` divides by the number of non-NULL values, but a 0 is a value: it counts and it pulls the average down.' },
		'SELECT avg(total) FROM commandes;'
	),
	d(
		'moyen',
		{ fr: 'Les grosses commandes par client', en: 'Large orders per customer' },
		signature,
		{ fr: 'La somme des montants supérieurs à 40, par numéro de client croissant.', en: 'The sum of the amounts above 40, by increasing customer id.' },
		[
			['', '1|150'],
			['INSERT INTO commandes VALUES (13, 2, 60);', '1|150\n2|60']
		],
		['SELECT', 'client', ',', 'sum', '(', 'total', ')', 'FROM', 'commandes', 'WHERE', 'total', '>', '40', 'GROUP', 'BY', 'client', 'ORDER', 'BY', 'client', ';'],
		['HAVING', 'count', 'DISTINCT'],
		{ fr: '`WHERE` filtre les lignes avant l\'agrégat : un client dont aucune commande ne dépasse 40 n\'apparaît pas du tout.', en: '`WHERE` filters rows before the aggregate: a customer with no order above 40 does not appear at all.' },
		'SELECT client, sum(total) FROM commandes WHERE total > 40 GROUP BY client ORDER BY client;'
	),
	d(
		'difficile',
		{ fr: 'Les clients sans montant inconnu', en: 'Customers with no unknown amount' },
		signature,
		{ fr: 'Le numéro des clients dont toutes les commandes ont un montant connu, dans l\'ordre croissant.', en: 'The ids of the customers whose orders all have a known amount, in increasing order.' },
		[
			['', '1\n2'],
			['INSERT INTO commandes VALUES (13, 2, NULL);', '1']
		],
		['SELECT', 'client', 'FROM', 'commandes', 'GROUP', 'BY', 'client', 'HAVING', 'count', '(', '*', ')', '=', 'count', '(', 'total', ')', 'ORDER', 'BY', 'client', ';'],
		['WHERE', 'sum', 'avg'],
		{ fr: 'Comparer `count(*)` à `count(colonne)` est le seul test qui repère les NULL d\'un groupe, et il tient dans `HAVING`.', en: 'Comparing `count(*)` with `count(column)` is the only test that finds the NULLs of a group, and it fits in `HAVING`.' },
		'SELECT client FROM commandes GROUP BY client HAVING count(*) = count(total) ORDER BY client;'
	)
];
