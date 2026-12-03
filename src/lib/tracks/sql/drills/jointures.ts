import { d } from './helpers.ts';

const tabs = [
	'CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT);',
	'CREATE TABLE commandes (id INTEGER PRIMARY KEY, client INTEGER, total INTEGER);',
	"INSERT INTO clients VALUES (1, 'Ada'), (2, 'Bob'), (3, 'Cy');",
	'INSERT INTO commandes VALUES (10, 1, 100), (11, 1, 50), (12, 2, 30);'
].join('\n');

const detail = [
	tabs,
	'CREATE TABLE lignes (id INTEGER PRIMARY KEY, commande INTEGER, qte INTEGER);',
	'INSERT INTO lignes VALUES (100, 10, 1), (101, 10, 2), (102, 10, 3), (103, 11, 1), (104, 12, 1);'
].join('\n');

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Chaque commande avec son client', en: 'Every order with its customer' },
		signature: tabs,
		prompt: {
			fr: "L'identifiant de chaque commande et le nom de son client, par identifiant de commande croissant.",
			en: 'Each order id with its customer name, by increasing order id.'
		},
		examples: [
			['', '10|Ada\n11|Ada\n12|Bob'],
			['INSERT INTO commandes VALUES (13, 3, 20), (14, 9, 20);', '10|Ada\n11|Ada\n12|Bob\n13|Cy']
		],
		solution:
			'SELECT o.id, c.nom FROM commandes o JOIN clients c ON c.id = o.client ORDER BY o.id;',
		hints: [
			{
				fr: "Une ligne par commande existante, avec le nom du client tiré de l'autre table par la clé étrangère.",
				en: 'One row per existing order, with the customer name pulled from the other table by the foreign key.'
			},
			{
				fr: "`JOIN clients ON c.id = o.client`, un alias par table, puis tri sur l'identifiant de commande.",
				en: '`JOIN clients ON c.id = o.client`, one alias per table, then sort on the order id.'
			}
		],
		why: {
			fr: "`JOIN` sans correspondance ne renvoie rien : la commande du client 9 disparaît, là où un `LEFT JOIN` depuis `commandes` l'aurait gardée.",
			en: '`JOIN` with no match returns nothing: the order of customer 9 disappears, where a `LEFT JOIN` from `commandes` would have kept it.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Toutes les paires', en: 'Every pair' },
		signature: tabs,
		prompt: {
			fr: 'Le nombre de couples (client, commande) possibles, sans condition.',
			en: 'The number of possible (customer, order) pairs, with no condition.'
		},
		examples: [
			['', '9'],
			["INSERT INTO clients VALUES (4, 'Dee');", '12']
		],
		solution: 'SELECT count(*) FROM clients CROSS JOIN commandes;',
		hints: [
			{
				fr: 'Aucune condition à respecter : chaque client doit rencontrer chaque commande, sans exception.',
				en: 'No condition to honour: every customer must meet every order, without exception.'
			},
			{
				fr: '`CROSS JOIN` entre les deux tables, puis un `count(*)` sur le résultat.',
				en: '`CROSS JOIN` between the two tables, then a `count(*)` over the result.'
			}
		],
		why: {
			fr: '`CROSS JOIN` combine chaque ligne de gauche avec chaque ligne de droite, sans condition : le nombre de lignes est le produit des deux.',
			en: '`CROSS JOIN` combines every left row with every right row, with no condition: the row count is the product of the two.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Les clients sans commande', en: 'Customers with no order' },
		signature: tabs,
		prompt: {
			fr: "Le nom des clients qui n'ont aucune commande, par ordre alphabétique.",
			en: 'The names of the customers with no order at all, alphabetically.'
		},
		examples: [
			['', 'Cy'],
			["INSERT INTO clients VALUES (4, 'Dee');", 'Cy\nDee']
		],
		solution:
			'SELECT c.nom FROM clients c LEFT JOIN commandes o ON o.client = c.id WHERE o.id IS NULL ORDER BY c.nom;',
		hints: [
			{
				fr: "Le résultat est l'inverse d'une jointure ordinaire : ce sont les lignes sans correspondance qu'il faut garder.",
				en: 'The result is the reverse of a plain join: the unmatched rows are the ones to keep.'
			},
			{
				fr: '`LEFT JOIN` depuis `clients`, puis `WHERE o.id IS NULL` pour ne garder que les orphelins.',
				en: '`LEFT JOIN` from `clients`, then `WHERE o.id IS NULL` to keep only the orphans.'
			}
		],
		why: {
			fr: "L'anti-join est un `LEFT JOIN` dont on ne garde que les lignes sans correspondance ; un `INNER JOIN` ne renverrait au contraire que celles qui en ont une.",
			en: 'The anti-join is a `LEFT JOIN` keeping only the unmatched rows; an `INNER JOIN` would return exactly the ones that do match.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Une condition sur la table de droite', en: 'A condition on the right table' },
		signature: tabs,
		prompt: {
			fr: 'Le nom de chaque client avec le montant de ses commandes supérieures à 60, par nom croissant.',
			en: 'Each customer name with the amount of their orders above 60, by increasing name.'
		},
		examples: [
			['', 'Ada|100\nBob|NULL\nCy|NULL'],
			['INSERT INTO commandes VALUES (13, 2, 80);', 'Ada|100\nBob|80\nCy|NULL']
		],
		solution:
			'SELECT c.nom, o.total FROM clients c LEFT JOIN commandes o ON o.client = c.id AND o.total > 60 ORDER BY c.nom;',
		hints: [
			{
				fr: 'Tous les clients restent dans la sortie, y compris ceux dont aucune commande ne passe le seuil.',
				en: 'Every customer stays in the output, including those with no order above the threshold.'
			},
			{
				fr: "`LEFT JOIN` dont la condition supplémentaire s'ajoute dans le `ON` avec `AND`, jamais dans le `WHERE`.",
				en: 'A `LEFT JOIN` whose extra condition goes into the `ON` after `AND`, never into the `WHERE`.'
			}
		],
		why: {
			fr: 'Une condition sur la table de droite se met dans `ON` pour garder toutes les lignes de gauche ; dans `WHERE`, elle les élimine.',
			en: 'A condition on the right table belongs in `ON` to keep every left row; in `WHERE`, it removes them.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Les paires de clients', en: 'Pairs of customers' },
		signature: tabs,
		prompt: {
			fr: 'Chaque paire de clients, une seule fois, par nom croissant puis par second nom croissant.',
			en: 'Every pair of customers, once each, by increasing name then increasing second name.'
		},
		examples: [
			['', 'Ada|Bob\nAda|Cy\nBob|Cy'],
			[
				"INSERT INTO clients VALUES (4, 'Dee');",
				'Ada|Bob\nAda|Cy\nAda|Dee\nBob|Cy\nBob|Dee\nCy|Dee'
			]
		],
		solution:
			'SELECT a.nom, b.nom FROM clients a JOIN clients b ON a.id < b.id ORDER BY a.nom, b.nom;',
		hints: [
			{
				fr: 'Chaque paire une seule fois : la même table des deux côtés, avec deux alias et un ordre strict.',
				en: 'Each pair once only: the same table on both sides, two aliases, and a strict order.'
			},
			{
				fr: 'Une auto-jointure `clients a JOIN clients b ON a.id < b.id` suffit, sans `DISTINCT`.',
				en: 'A self-join `clients a JOIN clients b ON a.id < b.id` is enough, with no `DISTINCT`.'
			}
		],
		why: {
			fr: "`a.id < b.id` ne garde chaque paire qu'une fois : avec `<>` chaque paire sort deux fois, avec `=` aucune.",
			en: '`a.id < b.id` keeps each pair once: with `<>` every pair comes out twice, with `=` none at all.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Les lignes de détail par client', en: 'Detail lines per customer' },
		signature: detail,
		prompt: {
			fr: 'Le nom de chaque client et son nombre de lignes de détail, par nom croissant ; un client sans commande compte 0.',
			en: 'Each customer name with their number of detail lines, by increasing name; a customer with no order counts 0.'
		},
		examples: [
			['', 'Ada|4\nBob|1\nCy|0'],
			[
				'INSERT INTO commandes VALUES (13, 3, 20); INSERT INTO lignes VALUES (105, 13, 1);',
				'Ada|4\nBob|1\nCy|1'
			]
		],
		solution:
			'SELECT c.nom, count(l.id) FROM clients c LEFT JOIN commandes o ON o.client = c.id LEFT JOIN lignes l ON l.commande = o.id GROUP BY c.id ORDER BY c.nom;',
		hints: [
			{
				fr: "Le client sans commande doit sortir avec 0 : la chaîne de jointures doit le conserver jusqu'au bout.",
				en: 'The customer with no order must come out with 0: the join chain has to carry them all the way.'
			},
			{
				fr: 'Deux `LEFT JOIN` enchaînés, puis `count(l.id)` dans un `GROUP BY c.id`.',
				en: 'Two chained `LEFT JOIN`s, then `count(l.id)` inside a `GROUP BY c.id`.'
			}
		],
		why: {
			fr: 'Il faut `count(l.id)`, jamais `count(*)` : la ligne complétée par NULL reste une ligne, et `count(*)` compterait 1 pour le client sans commande.',
			en: 'It takes `count(l.id)`, never `count(*)`: the NULL-filled row is still a row, and `count(*)` would count 1 for the customer with no order.'
		}
	})
];
