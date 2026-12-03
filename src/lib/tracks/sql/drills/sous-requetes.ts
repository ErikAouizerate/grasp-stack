import { d } from './helpers.ts';

/**
 * The data every drill of this theme runs against. `commandes.client` is
 * nullable on purpose: it is the NULL that empties a `NOT IN`.
 */
const schema = `CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT NOT NULL);
CREATE TABLE commandes (id INTEGER PRIMARY KEY, client INTEGER, total INTEGER NOT NULL);
INSERT INTO clients VALUES (1, 'ada'), (2, 'bob'), (3, 'cleo');
INSERT INTO commandes VALUES (1, 1, 120), (2, 1, 80), (3, 3, 40);`;

export const drills = [
	d(
		'facile',
		{ fr: 'Clients avec commande', en: 'Clients with an order' },
		schema,
		{
			fr: 'Les clients qui ont au moins une commande, triés par nom.',
			en: 'The clients with at least one order, sorted by name.'
		},
		[
			['', 'ada\ncleo'],
			['INSERT INTO commandes VALUES (4, 2, 10);', 'ada\nbob\ncleo']
		],
		[
			'SELECT',
			'nom',
			'FROM',
			'clients',
			'WHERE',
			'id',
			'IN',
			'(',
			'SELECT',
			'client',
			'FROM',
			'commandes',
			')',
			'ORDER',
			'BY',
			'nom',
			';'
		],
		['= (SELECT client FROM commandes)', 'IN (SELECT count(client) FROM commandes)', 'NOT IN'],
		{
			fr: '`IN (SELECT …)` compare chaque ligne à un ensemble : une commande suffit, et le client ne sort qu’une fois.',
			en: '`IN (SELECT …)` compares each row to a set: one order is enough, and the client comes out once.'
		},
		'SELECT nom FROM clients WHERE id IN (SELECT client FROM commandes) ORDER BY nom;'
	),
	d(
		'facile',
		{ fr: 'Au-dessus de la moyenne', en: 'Above the average' },
		schema,
		{
			fr: 'Les commandes dont le total dépasse la moyenne de toutes les commandes.',
			en: 'The orders whose total is above the average of all orders.'
		},
		[
			['', '1'],
			['INSERT INTO commandes VALUES (4, 2, 400);', '4']
		],
		[
			'SELECT',
			'id',
			'FROM',
			'commandes',
			'WHERE',
			'total',
			'>',
			'(',
			'SELECT',
			'avg',
			'(',
			'total',
			')',
			'FROM',
			'commandes',
			')',
			'ORDER',
			'BY',
			'id',
			';'
		],
		['>=', '(SELECT max(total) FROM commandes)', 'count'],
		{
			fr: 'Une sous-requête sans corrélation se calcule une fois, et le `>` compare chaque ligne à ce scalaire.',
			en: 'An uncorrelated subquery is computed once, and `>` compares each row to that scalar.'
		},
		'SELECT id FROM commandes WHERE total > (SELECT avg(total) FROM commandes) ORDER BY id;'
	),
	d(
		'moyen',
		{ fr: 'Sans aucune commande', en: 'Without a single order' },
		schema,
		{
			fr: 'Les clients qui n’ont jamais commandé, triés par nom. La colonne `client` peut être NULL.',
			en: 'The clients who never ordered, sorted by name. The `client` column may be NULL.'
		},
		[
			['', 'bob'],
			['INSERT INTO commandes VALUES (4, NULL, 50);', 'bob']
		],
		[
			'SELECT',
			'nom',
			'FROM',
			'clients',
			'c',
			'WHERE',
			'NOT',
			'EXISTS',
			'(',
			'SELECT',
			'1',
			'FROM',
			'commandes',
			'o',
			'WHERE',
			'o.client',
			'=',
			'c.id',
			')',
			'ORDER',
			'BY',
			'nom',
			';'
		],
		['id NOT IN (SELECT client FROM commandes)', 'o.client IS NULL', 'o.client = c.id AND o.total > 0'],
		{
			fr: '`NOT EXISTS` n’est jamais NULL : il reste vrai en face d’un `client` NULL, là où `NOT IN` rendrait zéro ligne.',
			en: '`NOT EXISTS` is never NULL: it stays true in front of a NULL `client`, where `NOT IN` would return no row at all.'
		},
		'SELECT nom FROM clients c WHERE NOT EXISTS (SELECT 1 FROM commandes o WHERE o.client = c.id) ORDER BY nom;'
	),
	d(
		'moyen',
		{ fr: 'Compte par client', en: 'Count per client' },
		schema,
		{
			fr: 'Le nom de chaque client et son nombre de commandes, triés par nom.',
			en: 'Each client’s name and order count, sorted by name.'
		},
		[
			['', 'ada|2\nbob|0\ncleo|1'],
			['INSERT INTO commandes VALUES (4, 2, 10);', 'ada|2\nbob|1\ncleo|1']
		],
		[
			'SELECT',
			'nom',
			',',
			'(',
			'SELECT',
			'count',
			'(',
			'*',
			')',
			'FROM',
			'commandes',
			'o',
			'WHERE',
			'o.client',
			'=',
			'c.id',
			')',
			'AS',
			'n',
			'FROM',
			'clients',
			'c',
			'ORDER',
			'BY',
			'nom',
			';'
		],
		['count(client)', 'sum(o.total)', 'o.client = o.id'],
		{
			fr: 'Une sous-requête corrélée dans le `SELECT` se recalcule par ligne ; `count(*)` y renvoie 0, jamais NULL.',
			en: 'A correlated subquery in the `SELECT` list runs per row; `count(*)` there returns 0, never NULL.'
		},
		'SELECT nom, (SELECT count(*) FROM commandes o WHERE o.client = c.id) AS n FROM clients c ORDER BY nom;'
	),
	d(
		'moyen',
		{ fr: 'Total par client', en: 'Total per client' },
		schema,
		{
			fr: 'Les clients dont le total des commandes atteint 100, triés par nom.',
			en: 'The clients whose order total reaches 100, sorted by name.'
		},
		[
			['', 'ada'],
			['INSERT INTO commandes VALUES (4, 2, 150);', 'ada\nbob']
		],
		[
			'SELECT',
			'nom',
			'FROM',
			'(',
			'SELECT',
			'c.nom',
			'AS',
			'nom',
			',',
			'sum',
			'(',
			'o.total',
			')',
			'AS',
			's',
			'FROM',
			'clients',
			'c',
			'JOIN',
			'commandes',
			'o',
			'ON',
			'o.client',
			'=',
			'c.id',
			'GROUP',
			'BY',
			'c.id',
			')',
			'AS',
			't',
			'WHERE',
			's',
			'>=',
			'100',
			'ORDER',
			'BY',
			'nom',
			';'
		],
		['HAVING s >= 100', 'WHERE sum(o.total) >= 100', 's > 100'],
		{
			fr: 'La table dérivée agrège une fois, puis le `WHERE` extérieur filtre sur son résultat.',
			en: 'The derived table aggregates once, then the outer `WHERE` filters its result.'
		},
		'SELECT nom FROM (SELECT c.nom AS nom, sum(o.total) AS s FROM clients c JOIN commandes o ON o.client = c.id GROUP BY c.id) AS t WHERE s >= 100 ORDER BY nom;'
	),
	d(
		'difficile',
		{ fr: 'La plus grosse commande', en: 'The biggest order' },
		schema,
		{
			fr: 'Pour chaque client, l’id de sa commande la plus chère ; `NULL` s’il n’a jamais commandé.',
			en: 'For each client, the id of their most expensive order; `NULL` if they never ordered.'
		},
		[
			['', 'ada|1\nbob|NULL\ncleo|3'],
			['INSERT INTO commandes VALUES (4, 2, 300);', 'ada|1\nbob|4\ncleo|3']
		],
		[
			'SELECT',
			'c.nom',
			',',
			'(',
			'SELECT',
			'o.id',
			'FROM',
			'commandes',
			'o',
			'WHERE',
			'o.client',
			'=',
			'c.id',
			'ORDER',
			'BY',
			'o.total',
			'DESC',
			'LIMIT',
			'1',
			')',
			'AS',
			'best',
			'FROM',
			'clients',
			'c',
			'ORDER',
			'BY',
			'c.nom',
			';'
		],
		['ASC', 'max(o.id)', 'sum(o.total)'],
		{
			fr: 'Une sous-requête scalaire corrélée avec `ORDER BY … LIMIT 1` ne renvoie qu’une valeur, et NULL quand la ligne manque.',
			en: 'A correlated scalar subquery with `ORDER BY … LIMIT 1` returns one value, and NULL when the row is missing.'
		},
		'SELECT c.nom, (SELECT o.id FROM commandes o WHERE o.client = c.id ORDER BY o.total DESC LIMIT 1) AS best FROM clients c ORDER BY c.nom;'
	)
];
