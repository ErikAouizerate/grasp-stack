import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Les lignes sans valeur', en: 'The rows with no value' },
		'create table t (a integer);\ninsert into t values (1), (null), (2);',
		{ fr: 'Renvoie les lignes où `a` n\'a pas de valeur.', en: 'Return the rows where `a` has no value.' },
		[
			['', 'NULL'],
			['insert into t values (null);', 'NULL\nNULL']
		],
		['select', 'a', 'from', 't', 'where', 'a', 'is', 'null', ';'],
		['=', 'is not', '>'],
		{ fr: '`= NULL` ne renvoie jamais rien : c\'est `IS NULL` qui teste l\'absence de valeur.', en: '`= NULL` never returns anything: `IS NULL` is what tests for a missing value.' },
		'select a from t where a is null;'
	),
	d(
		'facile',
		{ fr: 'Doublons exacts', en: 'Exact duplicates' },
		"create table t (a integer, b text);\ninsert into t values (1, 'x'), (1, 'x'), (2, null), (2, null);",
		{ fr: 'Renvoie chaque couple `(a, b)` une seule fois, trié par `a` puis par `b`.', en: 'Return each `(a, b)` pair once, sorted by `a` then by `b`.' },
		[
			['', '1|x\n2|NULL'],
			["insert into t values (2, 'y');", '1|x\n2|NULL\n2|y']
		],
		['select', 'distinct', 'a', ',', 'b', 'from', 't', 'order', 'by', 'a', ',', 'b', ';'],
		['all', 'having', 'desc'],
		{ fr: '`DISTINCT` porte sur toutes les colonnes selectées, et deux `NULL` identiques comptent pour un.', en: '`DISTINCT` covers every selected column, and two identical `NULL`s count as one.' },
		'select distinct a, b from t order by a, b;'
	),
	d(
		'moyen',
		{ fr: 'Deux conditions à la fois', en: 'Two conditions at once' },
		"create table t (a integer, b text);\ninsert into t values (1, 'x'), (2, null), (3, null);",
		{ fr: 'Renvoie les lignes dont `a` est strictement positif et `b` absent, triées par `a`.', en: 'Return the rows where `a` is strictly positive and `b` is missing, sorted by `a`.' },
		[
			['', '2\n3'],
			['insert into t values (4, null);', '2\n3\n4']
		],
		['select', 'a', 'from', 't', 'where', 'a', '>', '0', 'and', 'b', 'is', 'null', 'order', 'by', 'a', ';'],
		['or', 'not', '<'],
		{ fr: '`b IS NULL` est un prédicat à part entière : il se combine à `a > 0` avec `AND`, sans `=` ni parenthèses.', en: '`b IS NULL` is a predicate of its own: it combines with `a > 0` through `AND`, with no `=` and no parentheses.' },
		'select a from t where a > 0 and b is null order by a;'
	),
	d(
		'moyen',
		{ fr: 'NULL ou 1', en: 'NULL or 1' },
		'create table t (a integer);\ninsert into t values (1), (null), (2);',
		{ fr: 'Renvoie les lignes où `a` vaut 1 ou n\'a pas de valeur, triées par `a`.', en: 'Return the rows where `a` is 1 or has no value, sorted by `a`.' },
		[
			['', 'NULL\n1'],
			['delete from t where a = 1;', 'NULL']
		],
		['select', 'a', 'from', 't', 'where', 'a', '=', '1', 'or', 'a', 'is', 'null', 'order', 'by', 'a', ';'],
		['and', 'in', 'not'],
		{ fr: '`OR` récupère la ligne sans valeur que `a = 1` perd : une branche `IS NULL` la rend visible.', en: '`OR` recovers the row with no value that `a = 1` loses: an `IS NULL` branch makes it visible.' },
		'select a from t where a = 1 or a is null order by a;'
	),
	d(
		'moyen',
		{ fr: 'Les deux plus grands', en: 'The two largest' },
		'create table t (a integer);\ninsert into t values (1), (2), (3);',
		{ fr: 'Renvoie les deux plus grandes valeurs de `a`, de la plus grande à la plus petite.', en: 'Return the two largest values of `a`, largest first.' },
		[
			['', '3\n2'],
			['insert into t values (4);', '4\n3']
		],
		['select', 'a', 'from', 't', 'order', 'by', 'a', 'desc', 'limit', '2', ';'],
		['asc', 'offset', '1'],
		{ fr: '`LIMIT` s\'applique après le tri : on trie d\'abord, on garde la tête ensuite.', en: '`LIMIT` applies after the sort: sort first, keep the head afterwards.' },
		'select a from t order by a desc limit 2;'
	),
	d(
		'difficile',
		{ fr: 'Tout sauf 1', en: 'Anything but 1' },
		'create table t (a integer);\ninsert into t values (1), (null), (2);',
		{ fr: 'Renvoie les lignes où `a` n\'est pas 1, y compris celles où `a` n\'a pas de valeur, triées par `a`.', en: 'Return the rows where `a` is not 1, including those where `a` has no value, sorted by `a`.' },
		[
			['', 'NULL\n2'],
			['update t set a = 1 where a = 2;', 'NULL']
		],
		['select', 'a', 'from', 't', 'where', 'a', 'is', 'not', '1', 'order', 'by', 'a', ';'],
		['<>', '!=', 'and'],
		{ fr: 'En SQLite, `IS NOT` ne renvoie jamais `NULL` : `NULL IS NOT 1` est vrai, alors que `NULL <> 1` fait disparaître la ligne.', en: 'In SQLite `IS NOT` never returns `NULL`: `NULL IS NOT 1` is true, where `NULL <> 1` makes the row disappear.' },
		'select a from t where a is not 1 order by a;'
	)
];
