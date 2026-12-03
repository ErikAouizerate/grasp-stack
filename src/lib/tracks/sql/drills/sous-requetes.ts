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
	d({
		level: 'facile',
		title: { fr: 'Clients avec commande', en: 'Clients with an order' },
		signature: schema,
		prompt: {
			fr: 'Les clients qui ont au moins une commande, triés par nom.',
			en: 'The clients with at least one order, sorted by name.'
		},
		examples: [
			['', 'ada\ncleo'],
			['INSERT INTO commandes VALUES (4, 2, 10);', 'ada\nbob\ncleo']
		],
		solution: 'SELECT nom FROM clients WHERE id IN (SELECT client FROM commandes) ORDER BY nom;',
		hints: [
			{
				fr: 'Appartenir à une liste suffit, et plusieurs commandes ne doivent pas dupliquer le client.',
				en: 'Being in a list is enough, and several orders must not duplicate the customer.'
			},
			{
				fr: "`IN (SELECT client FROM commandes)` teste l'appartenance à un ensemble, sans jointure.",
				en: '`IN (SELECT client FROM commandes)` tests membership in a set, with no join.'
			}
		],
		why: {
			fr: '`IN (SELECT …)` compare chaque ligne à un ensemble : une commande suffit, et le client ne sort qu’une fois.',
			en: '`IN (SELECT …)` compares each row to a set: one order is enough, and the client comes out once.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Au-dessus de la moyenne', en: 'Above the average' },
		signature: schema,
		prompt: {
			fr: 'Les commandes dont le total dépasse la moyenne de toutes les commandes.',
			en: 'The orders whose total is above the average of all orders.'
		},
		examples: [
			['', '1'],
			['INSERT INTO commandes VALUES (4, 2, 400);', '4']
		],
		solution:
			'SELECT id FROM commandes WHERE total > (SELECT avg(total) FROM commandes) ORDER BY id;',
		hints: [
			{
				fr: 'La moyenne se calcule sur toute la table, une fois, avant de servir de seuil aux lignes.',
				en: 'The average covers the whole table, computed once, before it serves as a threshold.'
			},
			{
				fr: 'Une sous-requête scalaire `(SELECT avg(total) FROM commandes)` se compare directement avec `>`.',
				en: 'A scalar subquery `(SELECT avg(total) FROM commandes)` compares directly with `>`.'
			}
		],
		why: {
			fr: 'Une sous-requête sans corrélation se calcule une fois, et le `>` compare chaque ligne à ce scalaire.',
			en: 'An uncorrelated subquery is computed once, and `>` compares each row to that scalar.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Sans aucune commande', en: 'Without a single order' },
		signature: schema,
		prompt: {
			fr: 'Les clients qui n’ont jamais commandé, triés par nom. La colonne `client` peut être NULL.',
			en: 'The clients who never ordered, sorted by name. The `client` column may be NULL.'
		},
		examples: [
			['', 'bob'],
			['INSERT INTO commandes VALUES (4, NULL, 50);', 'bob']
		],
		solution:
			'SELECT nom FROM clients c WHERE NOT EXISTS (SELECT 1 FROM commandes o WHERE o.client = c.id) ORDER BY nom;',
		hints: [
			{
				fr: 'Il faut trouver les clients dont la liste de commandes est vide, en restant juste si un `client` est `NULL`.',
				en: 'Find the customers whose order list is empty, and stay right even when a `client` is `NULL`.'
			},
			{
				fr: "`NOT EXISTS` sur une sous-requête corrélée par `o.client = c.id`, plutôt qu'un `NOT IN`.",
				en: '`NOT EXISTS` over a subquery correlated by `o.client = c.id`, rather than a `NOT IN`.'
			}
		],
		why: {
			fr: '`NOT EXISTS` n’est jamais NULL : il reste vrai en face d’un `client` NULL, là où `NOT IN` rendrait zéro ligne.',
			en: '`NOT EXISTS` is never NULL: it stays true in front of a NULL `client`, where `NOT IN` would return no row at all.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Compte par client', en: 'Count per client' },
		signature: schema,
		prompt: {
			fr: 'Le nom de chaque client et son nombre de commandes, triés par nom.',
			en: 'Each client’s name and order count, sorted by name.'
		},
		examples: [
			['', 'ada|2\nbob|0\ncleo|1'],
			['INSERT INTO commandes VALUES (4, 2, 10);', 'ada|2\nbob|1\ncleo|1']
		],
		solution:
			'SELECT nom, (SELECT count(*) FROM commandes o WHERE o.client = c.id) AS n FROM clients c ORDER BY nom;',
		hints: [
			{
				fr: 'Chaque client garde sa ligne, avec un compte calculé pour lui seul, même quand ce compte vaut zéro.',
				en: 'Every customer keeps their row, with a count computed for them alone, even when it is zero.'
			},
			{
				fr: "Une sous-requête corrélée dans la liste du `SELECT`, avec `count(*)` à l'intérieur.",
				en: 'A correlated subquery inside the `SELECT` list, with `count(*)` within it.'
			}
		],
		why: {
			fr: 'Une sous-requête corrélée dans le `SELECT` se recalcule par ligne ; `count(*)` y renvoie 0, jamais NULL.',
			en: 'A correlated subquery in the `SELECT` list runs per row; `count(*)` there returns 0, never NULL.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Total par client', en: 'Total per client' },
		signature: schema,
		prompt: {
			fr: 'Les clients dont le total des commandes atteint 100, triés par nom.',
			en: 'The clients whose order total reaches 100, sorted by name.'
		},
		examples: [
			['', 'ada'],
			['INSERT INTO commandes VALUES (4, 2, 150);', 'ada\nbob']
		],
		solution:
			'SELECT nom FROM (SELECT c.nom AS nom, sum(o.total) AS s FROM clients c JOIN commandes o ON o.client = c.id GROUP BY c.id) AS t WHERE s >= 100 ORDER BY nom;',
		hints: [
			{
				fr: "Le seuil porte sur une somme : il faut agréger d'abord, puis filtrer le résultat obtenu.",
				en: 'The threshold applies to a sum: aggregate first, then filter the result you obtained.'
			},
			{
				fr: '`FROM (SELECT …) AS t` puis `WHERE s >= 100` : le seuil vise la colonne agrégée.',
				en: '`FROM (SELECT …) AS t` then `WHERE s >= 100`: the threshold targets the aggregated column.'
			}
		],
		why: {
			fr: 'La table dérivée agrège une fois, puis le `WHERE` extérieur filtre sur son résultat.',
			en: 'The derived table aggregates once, then the outer `WHERE` filters its result.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'La plus grosse commande', en: 'The biggest order' },
		signature: schema,
		prompt: {
			fr: 'Pour chaque client, l’id de sa commande la plus chère ; `NULL` s’il n’a jamais commandé.',
			en: 'For each client, the id of their most expensive order; `NULL` if they never ordered.'
		},
		examples: [
			['', 'ada|1\nbob|NULL\ncleo|3'],
			['INSERT INTO commandes VALUES (4, 2, 300);', 'ada|1\nbob|4\ncleo|3']
		],
		solution:
			'SELECT c.nom, (SELECT o.id FROM commandes o WHERE o.client = c.id ORDER BY o.total DESC LIMIT 1) AS best FROM clients c ORDER BY c.nom;',
		hints: [
			{
				fr: "Une valeur par client, et `NULL` quand aucune commande n'existe : la sous-requête ne doit rendre qu'une valeur.",
				en: 'One value per customer, and `NULL` when no order exists: the subquery must return a single value.'
			},
			{
				fr: 'Sous-requête corrélée `(SELECT o.id … ORDER BY o.total DESC LIMIT 1)` dans le `SELECT`.',
				en: 'Correlated subquery `(SELECT o.id … ORDER BY o.total DESC LIMIT 1)` in the `SELECT` list.'
			}
		],
		why: {
			fr: 'Une sous-requête scalaire corrélée avec `ORDER BY … LIMIT 1` ne renvoie qu’une valeur, et NULL quand la ligne manque.',
			en: 'A correlated scalar subquery with `ORDER BY … LIMIT 1` returns one value, and NULL when the row is missing.'
		}
	})
];
