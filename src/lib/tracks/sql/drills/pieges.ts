import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Note vide, note absente', en: 'Empty note, missing note' },
		signature:
			"CREATE TABLE fiche(id INTEGER, note TEXT);\nINSERT INTO fiche VALUES (1, 'ok'), (2, ''), (3, NULL);",
		prompt: {
			fr: 'Compte les fiches dont la note est une chaîne vide, sans compter celles dont la note est absente.',
			en: 'Count the cards whose note is an empty string, without counting the ones whose note is missing.'
		},
		examples: [
			['', '1'],
			["INSERT INTO fiche VALUES (4, ''), (5, NULL);", '2']
		],
		solution: "SELECT count(*)\nFROM fiche\nWHERE note = '';",
		hints: [
			{
				fr: 'Deux choses se ressemblent sans être égales : seule la chaîne vide compte, pas la note absente.',
				en: 'Two things look alike without being equal: only the empty string counts, not the missing note.'
			},
			{
				fr: "`count(*)` sur un `WHERE note = ''`, sans `IS NULL` ni `COALESCE`.",
				en: "`count(*)` over a `WHERE note = ''`, with no `IS NULL` or `COALESCE`."
			}
		],
		why: {
			fr: "`NULL` n’est jamais égal à `''` : une note absente ne compte pas dans `note = ''`, et `IS NULL` la chercherait à part.",
			en: "`NULL` is never equal to `''`: a missing note does not count under `note = ''`, and `IS NULL` would look for it separately."
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Moyenne en réel', en: 'Average as a real' },
		signature:
			"CREATE TABLE ventes(region TEXT, montant INTEGER);\nINSERT INTO ventes VALUES ('nord', 10), ('nord', 20), ('sud', 7);",
		prompt: {
			fr: 'Donne la moyenne des montants du tableau, arrondie à deux décimales, sans perdre la partie décimale.',
			en: 'Return the average amount of the table, rounded to two decimals, without losing the fractional part.'
		},
		examples: [
			['', '12.33'],
			["INSERT INTO ventes VALUES ('sud', 7);", '11.0']
		],
		solution: 'SELECT round(1.0 * sum(montant) / count(*), 2)\nFROM ventes;',
		hints: [
			{
				fr: 'La division doit produire un réel : la partie décimale doit survivre dès le premier calcul.',
				en: 'The division must yield a real: the fractional part has to survive from the first step.'
			},
			{
				fr: 'Un `1.0` en facteur avant la division change le type ; `round(…, 2)` arrondit ensuite.',
				en: 'A `1.0` factor before the division changes the type; `round(…, 2)` rounds afterwards.'
			}
		],
		why: {
			fr: 'Deux entiers se divisent en entiers : sans `1.0` en tête, `37 / 3` vaut `12` et les décimales sont perdues avant l’arrondi.',
			en: 'Two integers divide as integers: without a leading `1.0`, `37 / 3` is `12` and the decimals are gone before rounding.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'La ligne du plus gros montant', en: 'The row of the largest amount' },
		signature:
			"CREATE TABLE commandes(client TEXT, ref TEXT, montant INTEGER);\nINSERT INTO commandes VALUES ('ada', 'A1', 10), ('ada', 'A2', 30), ('bob', 'B1', 7);",
		prompt: {
			fr: 'Pour chaque client, rends le plus gros montant et la référence de la ligne qui le porte, en une seule requête groupée.',
			en: 'For each customer, return the largest amount and the reference of the row that carries it, in a single grouped query.'
		},
		examples: [
			['', 'ada|30|A2\nbob|7|B1'],
			["INSERT INTO commandes VALUES ('bob', 'B2', 99);", 'ada|30|A2\nbob|99|B2']
		],
		solution: 'SELECT client, max(montant), ref\nFROM commandes\nGROUP BY client\nORDER BY client;',
		hints: [
			{
				fr: 'Deux informations sur la même ligne : le plus gros montant et la référence qui va avec, groupées par client.',
				en: 'Two pieces of information from one row: the largest amount and its reference, grouped by customer.'
			},
			{
				fr: 'Un `max(montant)` accompagné de la colonne `ref` non agrégée, avec `GROUP BY client`.',
				en: 'A `max(montant)` alongside the unaggregated `ref` column, with `GROUP BY client`.'
			}
		],
		why: {
			fr: 'Avec `min` ou `max` seul, SQLite prend la colonne nue sur la ligne qui a produit l’extrême ; en groupant aussi par `ref`, chaque groupe tombe à une ligne et le maximum perd son sens.',
			en: 'With a lone `min` or `max`, SQLite takes the bare column from the row that produced the extreme; grouping by `ref` as well cuts every group to one row and the maximum loses its meaning.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Codes sensibles à la casse', en: 'Case-sensitive codes' },
		signature:
			"CREATE TABLE articles(code TEXT);\nINSERT INTO articles VALUES ('ab12'), ('AB34'), ('ac56');",
		prompt: {
			fr: 'Liste les codes qui commencent par `ab` en minuscules, dans l’ordre alphabétique.',
			en: 'List the codes that start with lowercase `ab`, in alphabetical order.'
		},
		examples: [
			['', 'ab12'],
			["INSERT INTO articles VALUES ('ab99'), ('Ab77');", 'ab12\nab99']
		],
		solution: "SELECT code\nFROM articles\nWHERE code GLOB 'ab*'\nORDER BY code;",
		hints: [
			{
				fr: "La casse compte ici : `AB34` ne doit pas sortir, alors que la comparaison par défaut l'accepterait.",
				en: 'Case matters here: `AB34` must not come out, where the default comparison would accept it.'
			},
			{
				fr: '`GLOB` reconnaît `*` pour plusieurs caractères et `?` pour un seul, sans replier la casse.',
				en: '`GLOB` knows `*` for many characters and `?` for one, and never folds case.'
			}
		],
		why: {
			fr: '`LIKE` ignore la casse des lettres ASCII : pour distinguer `ab` de `AB`, il faut `GLOB`, dont le joker multi-caractères est `*`.',
			en: '`LIKE` ignores the case of ASCII letters: telling `ab` from `AB` needs `GLOB`, whose multi-character wildcard is `*`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Les tâches sans date de fin', en: 'Tasks with no end date' },
		signature:
			"CREATE TABLE taches(id INTEGER, fin TEXT);\nINSERT INTO taches VALUES (1, '2024-03-01'), (2, NULL), (3, '2024-04-02');",
		prompt: {
			fr: 'Liste les identifiants des tâches qui n’ont pas de date de fin, dans l’ordre des identifiants.',
			en: 'List the ids of the tasks with no end date, in id order.'
		},
		examples: [
			['', '2'],
			["INSERT INTO taches VALUES (4, ''), (5, NULL);", '2\n5']
		],
		solution: 'SELECT id\nFROM taches\nWHERE fin IS NULL\nORDER BY id;',
		hints: [
			{
				fr: "Une seule tâche n'a pas de date : une chaîne vide, elle, est une date et ne doit pas sortir.",
				en: 'Only one task has no date: an empty string is a date, and must not come out.'
			},
			{
				fr: "`WHERE fin IS NULL`, jamais `fin = NULL` ni `fin = ''`.",
				en: "`WHERE fin IS NULL`, never `fin = NULL` or `fin = ''`."
			}
		],
		why: {
			fr: "`fin = NULL` vaut `NULL` pour chaque ligne, donc n’en garde aucune : seul `IS NULL` trouve les dates absentes, et `= ''` trouverait la date vide.",
			en: "`fin = NULL` is `NULL` for every row, so it keeps none: only `IS NULL` finds the missing dates, while `= ''` would find the empty one."
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Affinité de la colonne', en: 'Column affinity' },
		signature:
			"CREATE TABLE codes(code TEXT);\nINSERT INTO codes VALUES (10), ('9'), ('abc'), (2.5);",
		prompt: {
			fr: 'Affiche chaque code avec sa classe de stockage réelle, dans l’ordre du texte.',
			en: 'Show every code with its real storage class, in text order.'
		},
		examples: [
			['', '10|text\n2.5|text\n9|text\nabc|text'],
			["DELETE FROM codes WHERE code = 'abc';", '10|text\n2.5|text\n9|text']
		],
		solution: 'SELECT code, typeof(code)\nFROM codes\nORDER BY code;',
		hints: [
			{
				fr: 'Ce qui est stocké ne correspond plus à ce qui a été inséré : il faut afficher la classe réelle.',
				en: 'What is stored no longer matches what was inserted: show the real storage class.'
			},
			{
				fr: "`typeof(code)` à côté de la valeur, puis `ORDER BY code` pour l'ordre du texte.",
				en: '`typeof(code)` next to the value, then `ORDER BY code` for text order.'
			}
		],
		why: {
			fr: 'L’affinité `TEXT` convertit à l’écriture : les nombres deviennent du texte, et `ORDER BY` les trie alors caractère par caractère, 10 avant 2.5.',
			en: '`TEXT` affinity converts on write: numbers become text, and `ORDER BY` then sorts them character by character, 10 before 2.5.'
		}
	})
];
