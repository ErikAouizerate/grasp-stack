import { d } from './helpers.ts';

const tabs = [
	'CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT);',
	'CREATE TABLE commandes (id INTEGER PRIMARY KEY, client INTEGER, total INTEGER);',
	"INSERT INTO clients VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cy');",
	'INSERT INTO commandes VALUES (10, 1, 100), (11, 1, 50), (12, 2, 30);'
].join('\n');

const detail = [tabs, 'CREATE TABLE lignes (id INTEGER PRIMARY KEY, commande INTEGER, qte INTEGER);', 'INSERT INTO lignes VALUES (100, 10, 1), (101, 10, 2), (102, 10, 3), (103, 11, 1), (104, 12, 1);'].join('\n');

export const drills = [
	d(
		'facile',
		{ fr: 'Chaque commande avec son client', en: 'Every order with its customer' },
		tabs,
		{ fr: 'L\'identifiant de chaque commande et le nom de son client, par identifiant de commande croissant.', en: 'Each order id with its customer name, by increasing order id.' },
		[
			['', '10|Ada\n11|Ada\n12|Bob'],
			['INSERT INTO commandes VALUES (13, 3, 20), (14, 9, 20);', '10|Ada\n11|Ada\n12|Bob\n13|Cy']
		],
		['SELECT', 'o.id', ',', 'c.nom', 'FROM', 'commandes', 'o', 'JOIN', 'clients', 'c', 'ON', 'c.id', '=', 'o.client', 'ORDER', 'BY', 'o.id', ';'],
		['LEFT', 'USING', 'WHERE'],
		{ fr: '`JOIN` sans correspondance ne renvoie rien : la commande du client 9 disparaît, là où un `LEFT JOIN` depuis `commandes` l\'aurait gardée.', en: '`JOIN` with no match returns nothing: the order of customer 9 disappears, where a `LEFT JOIN` from `commandes` would have kept it.' },
		'SELECT o.id, c.nom FROM commandes o JOIN clients c ON c.id = o.client ORDER BY o.id;'
	),
	d(
		'facile',
		{ fr: 'Toutes les paires', en: 'Every pair' },
		tabs,
		{ fr: 'Le nombre de couples (client, commande) possibles, sans condition.', en: 'The number of possible (customer, order) pairs, with no condition.' },
		[
			['', '9'],
			["INSERT INTO clients VALUES (4, 'Dee');", '12']
		],
		['SELECT', 'count', '(', '*', ')', 'FROM', 'clients', 'CROSS', 'JOIN', 'commandes', ';'],
		['ON', 'JOIN', 'DISTINCT'],
		{ fr: '`CROSS JOIN` combine chaque ligne de gauche avec chaque ligne de droite, sans condition : le nombre de lignes est le produit des deux.', en: '`CROSS JOIN` combines every left row with every right row, with no condition: the row count is the product of the two.' },
		'SELECT count(*) FROM clients CROSS JOIN commandes;'
	),
	d(
		'moyen',
		{ fr: 'Les clients sans commande', en: 'Customers with no order' },
		tabs,
		{ fr: 'Le nom des clients qui n\'ont aucune commande, par ordre alphabétique.', en: 'The names of the customers with no order at all, alphabetically.' },
		[
			['', 'Cy'],
			["INSERT INTO clients VALUES (4, 'Dee');", 'Cy\nDee']
		],
		['SELECT', 'c.nom', 'FROM clients c', 'LEFT JOIN commandes o', 'ON o.client = c.id', 'WHERE o.id IS NULL', 'ORDER BY c.nom;'],
		['JOIN commandes o', 'WHERE o.client = NULL', 'WHERE o.id IS NOT NULL'],
		{ fr: 'L\'anti-join est un `LEFT JOIN` dont on ne garde que les lignes sans correspondance ; un `INNER JOIN` ne renverrait au contraire que celles qui en ont une.', en: 'The anti-join is a `LEFT JOIN` keeping only the unmatched rows; an `INNER JOIN` would return exactly the ones that do match.' },
		'SELECT c.nom FROM clients c LEFT JOIN commandes o ON o.client = c.id WHERE o.id IS NULL ORDER BY c.nom;'
	),
	d(
		'moyen',
		{ fr: 'Une condition sur la table de droite', en: 'A condition on the right table' },
		tabs,
		{ fr: 'Le nom de chaque client avec le montant de ses commandes supérieures à 60, par nom croissant.', en: 'Each customer name with the amount of their orders above 60, by increasing name.' },
		[
			['', 'Ada|100\nBob|NULL\nCy|NULL'],
			['INSERT INTO commandes VALUES (13, 2, 80);', 'Ada|100\nBob|80\nCy|NULL']
		],
		['SELECT', 'c.nom', ',', 'o.total', 'FROM clients c', 'LEFT JOIN commandes o', 'ON o.client = c.id AND o.total > 60', 'ORDER BY c.nom;'],
		['WHERE o.total > 60', 'ON o.total > 60', 'JOIN commandes o'],
		{ fr: 'Une condition sur la table de droite se met dans `ON` pour garder toutes les lignes de gauche ; dans `WHERE`, elle les élimine.', en: 'A condition on the right table belongs in `ON` to keep every left row; in `WHERE`, it removes them.' },
		'SELECT c.nom, o.total FROM clients c LEFT JOIN commandes o ON o.client = c.id AND o.total > 60 ORDER BY c.nom;'
	),
	d(
		'moyen',
		{ fr: 'Les paires de clients', en: 'Pairs of customers' },
		tabs,
		{ fr: 'Chaque paire de clients, une seule fois, par nom croissant puis par second nom croissant.', en: 'Every pair of customers, once each, by increasing name then increasing second name.' },
		[
			['', 'Ada|Bob\nAda|Cy\nBob|Cy'],
			["INSERT INTO clients VALUES (4, 'Dee');", 'Ada|Bob\nAda|Cy\nAda|Dee\nBob|Cy\nBob|Dee\nCy|Dee']
		],
		['SELECT', 'a.nom', ',', 'b.nom', 'FROM', 'clients', 'a', 'JOIN', 'clients', 'b', 'ON', 'a.id', '<', 'b.id', 'ORDER', 'BY', 'a.nom', ',', 'b.nom', ';'],
		['CROSS', '=', 'USING'],
		{ fr: '`a.id < b.id` ne garde chaque paire qu\'une fois : avec `<>` chaque paire sort deux fois, avec `=` aucune.', en: '`a.id < b.id` keeps each pair once: with `<>` every pair comes out twice, with `=` none at all.' },
		'SELECT a.nom, b.nom FROM clients a JOIN clients b ON a.id < b.id ORDER BY a.nom, b.nom;'
	),
	d(
		'difficile',
		{ fr: 'Les lignes de détail par client', en: 'Detail lines per customer' },
		detail,
		{ fr: 'Le nom de chaque client et son nombre de lignes de détail, par nom croissant ; un client sans commande compte 0.', en: 'Each customer name with their number of detail lines, by increasing name; a customer with no order counts 0.' },
		[
			['', 'Ada|4\nBob|1\nCy|0'],
			['INSERT INTO commandes VALUES (13, 3, 20); INSERT INTO lignes VALUES (105, 13, 1);', 'Ada|4\nBob|1\nCy|1']
		],
		['SELECT', 'c.nom', ',', 'count(l.id)', 'FROM clients c', 'LEFT JOIN commandes o', 'ON o.client = c.id', 'LEFT JOIN lignes l', 'ON l.commande = o.id', 'GROUP BY c.id', 'ORDER BY c.nom;'],
		['count(*)', 'JOIN commandes o', 'GROUP BY l.id'],
		{ fr: 'Il faut `count(l.id)`, jamais `count(*)` : la ligne complétée par NULL reste une ligne, et `count(*)` compterait 1 pour le client sans commande.', en: 'It takes `count(l.id)`, never `count(*)`: the NULL-filled row is still a row, and `count(*)` would count 1 for the customer with no order.' },
		'SELECT c.nom, count(l.id) FROM clients c LEFT JOIN commandes o ON o.client = c.id LEFT JOIN lignes l ON l.commande = o.id GROUP BY c.id ORDER BY c.nom;'
	)
];
