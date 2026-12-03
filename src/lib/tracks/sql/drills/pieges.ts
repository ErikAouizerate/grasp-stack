import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Note vide, note absente', en: 'Empty note, missing note' },
		"CREATE TABLE fiche(id INTEGER, note TEXT);\nINSERT INTO fiche VALUES (1, 'ok'), (2, ''), (3, NULL);",
		{ fr: 'Compte les fiches dont la note est une chaîne vide, sans compter celles dont la note est absente.', en: 'Count the cards whose note is an empty string, without counting the ones whose note is missing.' },
		[
			['', '1'],
			["INSERT INTO fiche VALUES (4, ''), (5, NULL);", '2']
		],
		['SELECT', 'count(*)', '\n', 'FROM', 'fiche', '\n', 'WHERE note = \'\';'],
		['WHERE note IS NULL;', 'WHERE note IS NOT NULL;', 'WHERE note <> \'\';'],
		{ fr: '`NULL` n’est jamais égal à `\'\'` : une note absente ne compte pas dans `note = \'\'`, et `IS NULL` la chercherait à part.', en: '`NULL` is never equal to `\'\'`: a missing note does not count under `note = \'\'`, and `IS NULL` would look for it separately.' },
		"SELECT count(*)\nFROM fiche\nWHERE note = '';"
	),
	d(
		'facile',
		{ fr: 'Moyenne en réel', en: 'Average as a real' },
		"CREATE TABLE ventes(region TEXT, montant INTEGER);\nINSERT INTO ventes VALUES ('nord', 10), ('nord', 20), ('sud', 7);",
		{ fr: 'Donne la moyenne des montants du tableau, arrondie à deux décimales, sans perdre la partie décimale.', en: 'Return the average amount of the table, rounded to two decimals, without losing the fractional part.' },
		[
			['', '12.33'],
			["INSERT INTO ventes VALUES ('sud', 7);", '11.0']
		],
		['SELECT', 'round(1.0 * sum(montant) / count(*), 2)', '\n', 'FROM', 'ventes;'],
		['SELECT round(sum(montant) / count(*), 2) FROM ventes;', 'SELECT sum(montant) / count(*) FROM ventes;', 'SELECT round(sum(montant) / count(*)) FROM ventes;'],
		{ fr: 'Deux entiers se divisent en entiers : sans `1.0` en tête, `37 / 3` vaut `12` et les décimales sont perdues avant l’arrondi.', en: 'Two integers divide as integers: without a leading `1.0`, `37 / 3` is `12` and the decimals are gone before rounding.' },
		'SELECT round(1.0 * sum(montant) / count(*), 2)\nFROM ventes;'
	),
	d(
		'moyen',
		{ fr: 'La ligne du plus gros montant', en: 'The row of the largest amount' },
		"CREATE TABLE commandes(client TEXT, ref TEXT, montant INTEGER);\nINSERT INTO commandes VALUES ('ada', 'A1', 10), ('ada', 'A2', 30), ('bob', 'B1', 7);",
		{ fr: 'Pour chaque client, rends le plus gros montant et la référence de la ligne qui le porte, en une seule requête groupée.', en: 'For each customer, return the largest amount and the reference of the row that carries it, in a single grouped query.' },
		[
			['', 'ada|30|A2\nbob|7|B1'],
			["INSERT INTO commandes VALUES ('bob', 'B2', 99);", 'ada|30|A2\nbob|99|B2']
		],
		['SELECT', 'client,', 'max(montant),', 'ref', '\n', 'FROM', 'commandes', '\n', 'GROUP BY client', '\n', 'ORDER BY client;'],
		['min(montant),', 'first_value(ref)', 'GROUP BY client, ref'],
		{ fr: 'Avec `min` ou `max` seul, SQLite prend la colonne nue sur la ligne qui a produit l’extrême ; en groupant aussi par `ref`, chaque groupe tombe à une ligne et le maximum perd son sens.', en: 'With a lone `min` or `max`, SQLite takes the bare column from the row that produced the extreme; grouping by `ref` as well cuts every group to one row and the maximum loses its meaning.' },
		'SELECT client, max(montant), ref\nFROM commandes\nGROUP BY client\nORDER BY client;'
	),
	d(
		'moyen',
		{ fr: 'Codes sensibles à la casse', en: 'Case-sensitive codes' },
		"CREATE TABLE articles(code TEXT);\nINSERT INTO articles VALUES ('ab12'), ('AB34'), ('ac56');",
		{ fr: 'Liste les codes qui commencent par `ab` en minuscules, dans l’ordre alphabétique.', en: 'List the codes that start with lowercase `ab`, in alphabetical order.' },
		[
			['', 'ab12'],
			["INSERT INTO articles VALUES ('ab99'), ('Ab77');", 'ab12\nab99']
		],
		['SELECT', 'code', '\n', 'FROM', 'articles', '\n', "WHERE code GLOB 'ab*'", '\n', 'ORDER BY code;'],
		["WHERE code LIKE 'ab%'", "WHERE code GLOB 'AB*'", "WHERE code LIKE 'ab*'"],
		{ fr: '`LIKE` ignore la casse des lettres ASCII : pour distinguer `ab` de `AB`, il faut `GLOB`, dont le joker multi-caractères est `*`.', en: '`LIKE` ignores the case of ASCII letters: telling `ab` from `AB` needs `GLOB`, whose multi-character wildcard is `*`.' },
		"SELECT code\nFROM articles\nWHERE code GLOB 'ab*'\nORDER BY code;"
	),
	d(
		'moyen',
		{ fr: 'Les tâches sans date de fin', en: 'Tasks with no end date' },
		"CREATE TABLE taches(id INTEGER, fin TEXT);\nINSERT INTO taches VALUES (1, '2024-03-01'), (2, NULL), (3, '2024-04-02');",
		{ fr: 'Liste les identifiants des tâches qui n’ont pas de date de fin, dans l’ordre des identifiants.', en: 'List the ids of the tasks with no end date, in id order.' },
		[
			['', '2'],
			["INSERT INTO taches VALUES (4, ''), (5, NULL);", '2\n5']
		],
		['SELECT', 'id', '\n', 'FROM', 'taches', '\n', 'WHERE fin IS NULL', '\n', 'ORDER BY id;'],
		['WHERE fin = NULL', 'WHERE fin IS NOT NULL', "WHERE fin = ''"],
		{ fr: '`fin = NULL` vaut `NULL` pour chaque ligne, donc n’en garde aucune : seul `IS NULL` trouve les dates absentes, et `= \'\'` trouverait la date vide.', en: '`fin = NULL` is `NULL` for every row, so it keeps none: only `IS NULL` finds the missing dates, while `= \'\'` would find the empty one.' },
		'SELECT id\nFROM taches\nWHERE fin IS NULL\nORDER BY id;'
	),
	d(
		'difficile',
		{ fr: 'Affinité de la colonne', en: 'Column affinity' },
		"CREATE TABLE codes(code TEXT);\nINSERT INTO codes VALUES (10), ('9'), ('abc'), (2.5);",
		{ fr: 'Affiche chaque code avec sa classe de stockage réelle, dans l’ordre du texte.', en: 'Show every code with its real storage class, in text order.' },
		[
			['', '10|text\n2.5|text\n9|text\nabc|text'],
			["DELETE FROM codes WHERE code = 'abc';", '10|text\n2.5|text\n9|text']
		],
		['SELECT', 'code,', 'typeof(code)', '\n', 'FROM', 'codes', '\n', 'ORDER BY code;'],
		['typeof(CAST(code AS INTEGER)),', 'ORDER BY code + 0;', 'ORDER BY length(code);'],
		{ fr: 'L’affinité `TEXT` convertit à l’écriture : les nombres deviennent du texte, et `ORDER BY` les trie alors caractère par caractère, 10 avant 2.5.', en: '`TEXT` affinity converts on write: numbers become text, and `ORDER BY` then sorts them character by character, 10 before 2.5.' },
		'SELECT code, typeof(code)\nFROM codes\nORDER BY code;'
	)
];
