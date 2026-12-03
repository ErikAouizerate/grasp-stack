import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Du plus grand au plus petit', en: 'Largest to smallest' },
		signature: 'create table t (a integer);\ninsert into t values (1), (null), (3);',
		prompt: {
			fr: 'Trie `a` du plus grand au plus petit.',
			en: 'Sort `a` from largest to smallest.'
		},
		examples: [
			['', '3\n1\nNULL'],
			['insert into t values (null);', '3\n1\nNULL\nNULL']
		],
		solution: 'select a from t order by a desc;',
		hints: [
			{
				fr: "L'ordre attendu est l'inverse de l'habituel, et aucune ligne ne doit quitter le résultat.",
				en: 'The expected order is the reverse of the usual one, and no row may leave the result.'
			},
			{
				fr: 'La direction du tri se choisit dans le `ORDER BY`, avec le mot `DESC`.',
				en: 'The sort direction is chosen inside `ORDER BY`, with the word `DESC`.'
			}
		],
		why: {
			fr: "`DESC` inverse l'ordre, et `NULL`, plus petit que tout, se retrouve à la fin.",
			en: '`DESC` reverses the order, and `NULL`, smaller than anything, ends up last.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Les deux premières', en: 'The first two' },
		signature: 'create table t (a integer);\ninsert into t values (3), (null), (1);',
		prompt: {
			fr: 'Renvoie les deux premières lignes du tri croissant sur `a`.',
			en: 'Return the first two rows of the ascending sort on `a`.'
		},
		examples: [
			['', 'NULL\n1'],
			['insert into t values (0);', 'NULL\n0']
		],
		solution: 'select a from t order by a limit 2;',
		hints: [
			{
				fr: 'Il faut couper le résultat, pas choisir des valeurs : deux lignes seulement, en ordre croissant.',
				en: 'Cut the result, do not pick values: two rows only, in ascending order.'
			},
			{
				fr: '`LIMIT` compte des lignes et se place après le `ORDER BY`.',
				en: '`LIMIT` counts rows and comes after the `ORDER BY`.'
			}
		],
		why: {
			fr: '`LIMIT` garde la tête du tri : les `NULL` passent en premier, donc ils prennent une place dans la page.',
			en: '`LIMIT` keeps the head of the sort: `NULL`s come first, so they take a slot in the page.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'La page suivante', en: 'The next page' },
		signature: 'create table t (a integer);\ninsert into t values (1), (2), (3), (4);',
		prompt: {
			fr: 'Saute la première ligne du tri croissant sur `a`, puis renvoie les deux suivantes.',
			en: 'Skip the first row of the ascending sort on `a`, then return the next two.'
		},
		examples: [
			['', '2\n3'],
			['delete from t where a = 1;', '3\n4']
		],
		solution: 'select a from t order by a limit 2 offset 1;',
		hints: [
			{
				fr: 'Il faut sauter une ligne puis en prendre deux : ni un filtre, ni un autre tri.',
				en: 'Skip one row and then take two: neither a filter nor a different sort.'
			},
			{
				fr: '`LIMIT 2` et `OFFSET 1` se combinent à la fin de la requête, dans cet ordre.',
				en: '`LIMIT 2` and `OFFSET 1` combine at the end of the query, in that order.'
			}
		],
		why: {
			fr: '`OFFSET` saute avant que `LIMIT` compte : les deux ensemble font une page, pas un filtre.',
			en: '`OFFSET` skips before `LIMIT` counts: together they make a page, not a filter.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Départager les ex æquo', en: 'Break the ties' },
		signature:
			'create table t (a integer, b integer);\ninsert into t values (1, 3), (1, 2), (2, 1);',
		prompt: {
			fr: 'Trie par `a` croissant, puis par `b` croissant pour les ex æquo.',
			en: 'Sort by ascending `a`, then by ascending `b` for ties.'
		},
		examples: [
			['', '1|2\n1|3\n2|1'],
			['insert into t values (2, 0);', '1|2\n1|3\n2|0\n2|1']
		],
		solution: 'select a, b from t order by a, b;',
		hints: [
			{
				fr: "Une seule colonne de tri laisse l'ordre indécis : deux lignes au même `a` peuvent sortir dans n'importe quel sens.",
				en: 'One sort key leaves the order undecided: two rows with the same `a` may come out either way.'
			},
			{
				fr: 'La liste du `ORDER BY` accepte plusieurs colonnes, séparées par des virgules.',
				en: 'The `ORDER BY` list takes several columns, separated by commas.'
			}
		],
		why: {
			fr: "Une seule clé ne départage pas les ex æquo : la seconde clé rend l'ordre reproductible.",
			en: 'One key leaves ties undecided: the second key makes the order reproducible.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Trier sans la casse', en: 'Sort without case' },
		signature:
			"create table people (name text);\ninsert into people values ('Bob'), ('alice'), ('Ana');",
		prompt: {
			fr: 'Trie les noms par ordre alphabétique, majuscules et minuscules mêlées.',
			en: 'Sort the names alphabetically, whatever the case.'
		},
		examples: [
			['', 'alice\nAna\nBob'],
			["insert into people values ('Émile');", 'alice\nAna\nBob\nÉmile']
		],
		solution: 'select name from people order by name collate nocase;',
		hints: [
			{
				fr: 'Le tri attendu est alphabétique, toutes casses confondues : `alice` doit passer avant `Bob`.',
				en: 'The expected sort is alphabetical whatever the case: `alice` must come before `Bob`.'
			},
			{
				fr: "`COLLATE NOCASE` s'accroche à la colonne triée, à l'intérieur du `ORDER BY`.",
				en: '`COLLATE NOCASE` attaches to the sorted column, inside the `ORDER BY`.'
			}
		],
		why: {
			fr: '`NOCASE` replie la casse ASCII avant de comparer : sans lui, `BINARY` place toutes les majuscules avant les minuscules.',
			en: '`NOCASE` folds ASCII case before comparing: without it, `BINARY` puts every uppercase before every lowercase.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'NULL en dernier', en: 'NULL last' },
		signature: 'create table t (a integer);\ninsert into t values (2), (null), (1);',
		prompt: {
			fr: 'Trie `a` croissant en laissant les lignes sans valeur à la fin.',
			en: 'Sort `a` ascending and leave the rows with no value at the end.'
		},
		examples: [
			['', '1\n2\nNULL'],
			['delete from t where a is not null;', 'NULL']
		],
		solution: 'select a from t order by a is null, a;',
		hints: [
			{
				fr: 'La ligne sans valeur change de camp : cette fois elle doit sortir après toutes les autres.',
				en: 'The row with no value switches sides: this time it must come out after all the others.'
			},
			{
				fr: "Trie d'abord sur une expression `IS NULL`, puis sur `a` ; `NULLS LAST` fait aussi l'affaire.",
				en: 'Sort first on an `IS NULL` expression, then on `a`; `NULLS LAST` does the same job.'
			}
		],
		why: {
			fr: "`a IS NULL` vaut 1 pour les `NULL` : trier d'abord dessus les envoie en dernier ; `NULLS LAST` fait pareil depuis SQLite 3.30.",
			en: '`a IS NULL` is 1 for `NULL`s: sorting on it first sends them last; `NULLS LAST` does the same since SQLite 3.30.'
		}
	})
];
