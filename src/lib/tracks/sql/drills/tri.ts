import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Du plus grand au plus petit', en: 'Largest to smallest' },
		'create table t (a integer);\ninsert into t values (1), (null), (3);',
		{ fr: 'Trie `a` du plus grand au plus petit.', en: 'Sort `a` from largest to smallest.' },
		[
			['', '3\n1\nNULL'],
			['insert into t values (null);', '3\n1\nNULL\nNULL']
		],
		['select', 'a', 'from', 't', 'order', 'by', 'a', 'desc', ';'],
		['asc', 'limit', 'nulls first'],
		{ fr: '`DESC` inverse l\'ordre, et `NULL`, plus petit que tout, se retrouve à la fin.', en: '`DESC` reverses the order, and `NULL`, smaller than anything, ends up last.' },
		'select a from t order by a desc;'
	),
	d(
		'facile',
		{ fr: 'Les deux premières', en: 'The first two' },
		'create table t (a integer);\ninsert into t values (3), (null), (1);',
		{ fr: 'Renvoie les deux premières lignes du tri croissant sur `a`.', en: 'Return the first two rows of the ascending sort on `a`.' },
		[
			['', 'NULL\n1'],
			['insert into t values (0);', 'NULL\n0']
		],
		['select', 'a', 'from', 't', 'order', 'by', 'a', 'limit', '2', ';'],
		['offset', 'desc', '3'],
		{ fr: '`LIMIT` garde la tête du tri : les `NULL` passent en premier, donc ils prennent une place dans la page.', en: '`LIMIT` keeps the head of the sort: `NULL`s come first, so they take a slot in the page.' },
		'select a from t order by a limit 2;'
	),
	d(
		'moyen',
		{ fr: 'La page suivante', en: 'The next page' },
		'create table t (a integer);\ninsert into t values (1), (2), (3), (4);',
		{ fr: 'Saute la première ligne du tri croissant sur `a`, puis renvoie les deux suivantes.', en: 'Skip the first row of the ascending sort on `a`, then return the next two.' },
		[
			['', '2\n3'],
			['delete from t where a = 1;', '3\n4']
		],
		['select', 'a', 'from', 't', 'order', 'by', 'a', 'limit', '2', 'offset', '1', ';'],
		['3', 'desc', '0'],
		{ fr: '`OFFSET` saute avant que `LIMIT` compte : les deux ensemble font une page, pas un filtre.', en: '`OFFSET` skips before `LIMIT` counts: together they make a page, not a filter.' },
		'select a from t order by a limit 2 offset 1;'
	),
	d(
		'moyen',
		{ fr: 'Départager les ex æquo', en: 'Break the ties' },
		'create table t (a integer, b integer);\ninsert into t values (1, 3), (1, 2), (2, 1);',
		{ fr: 'Trie par `a` croissant, puis par `b` croissant pour les ex æquo.', en: 'Sort by ascending `a`, then by ascending `b` for ties.' },
		[
			['', '1|2\n1|3\n2|1'],
			['insert into t values (2, 0);', '1|2\n1|3\n2|0\n2|1']
		],
		['select', 'a', ',', 'b', 'from', 't', 'order', 'by', 'a', ',', 'b', ';'],
		['desc', 'distinct', '1'],
		{ fr: 'Une seule clé ne départage pas les ex æquo : la seconde clé rend l\'ordre reproductible.', en: 'One key leaves ties undecided: the second key makes the order reproducible.' },
		'select a, b from t order by a, b;'
	),
	d(
		'moyen',
		{ fr: 'Trier sans la casse', en: 'Sort without case' },
		"create table people (name text);\ninsert into people values ('Bob'), ('alice'), ('Ana');",
		{ fr: 'Trie les noms par ordre alphabétique, majuscules et minuscules mêlées.', en: 'Sort the names alphabetically, whatever the case.' },
		[
			['', 'alice\nAna\nBob'],
			["insert into people values ('Émile');", 'alice\nAna\nBob\nÉmile']
		],
		['select', 'name', 'from', 'people', 'order', 'by', 'name', 'collate', 'nocase', ';'],
		['binary', 'desc', 'lower'],
		{ fr: '`NOCASE` replie la casse ASCII avant de comparer : sans lui, `BINARY` place toutes les majuscules avant les minuscules.', en: '`NOCASE` folds ASCII case before comparing: without it, `BINARY` puts every uppercase before every lowercase.' },
		'select name from people order by name collate nocase;'
	),
	d(
		'difficile',
		{ fr: 'NULL en dernier', en: 'NULL last' },
		'create table t (a integer);\ninsert into t values (2), (null), (1);',
		{ fr: 'Trie `a` croissant en laissant les lignes sans valeur à la fin.', en: 'Sort `a` ascending and leave the rows with no value at the end.' },
		[
			['', '1\n2\nNULL'],
			['delete from t where a is not null;', 'NULL']
		],
		['select', 'a', 'from', 't', 'order', 'by', 'a', 'is', 'null', ',', 'a', ';'],
		['desc', 'nulls first', 'null'],
		{ fr: '`a IS NULL` vaut 1 pour les `NULL` : trier d\'abord dessus les envoie en dernier ; `NULLS LAST` fait pareil depuis SQLite 3.30.', en: '`a IS NULL` is 1 for `NULL`s: sorting on it first sends them last; `NULLS LAST` does the same since SQLite 3.30.' },
		'select a from t order by a is null, a;'
	)
];
