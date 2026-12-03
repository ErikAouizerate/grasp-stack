import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Les lignes sans valeur', en: 'The rows with no value' },
		signature: 'create table t (a integer);\ninsert into t values (1), (null), (2);',
		prompt: {
			fr: "Renvoie les lignes où `a` n'a pas de valeur.",
			en: 'Return the rows where `a` has no value.'
		},
		examples: [
			['', 'NULL'],
			['insert into t values (null);', 'NULL\nNULL']
		],
		solution: 'select a from t where a is null;',
		hints: [
			{
				fr: "Les trois lignes existent, une seule n'a pas de valeur : le filtre doit garder celle-là et écarter les autres.",
				en: 'All three rows exist, one carries no value: the filter must keep that one and drop the others.'
			},
			{
				fr: "`IS NULL` est un prédicat à part entière : il s'écrit seul, sans `=` ni parenthèses.",
				en: '`IS NULL` is a predicate in its own right: it is written alone, with no `=` or parentheses.'
			}
		],
		why: {
			fr: "`= NULL` ne renvoie jamais rien : c'est `IS NULL` qui teste l'absence de valeur.",
			en: '`= NULL` never returns anything: `IS NULL` is what tests for a missing value.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Doublons exacts', en: 'Exact duplicates' },
		signature:
			"create table t (a integer, b text);\ninsert into t values (1, 'x'), (1, 'x'), (2, null), (2, null);",
		prompt: {
			fr: 'Renvoie chaque couple `(a, b)` une seule fois, trié par `a` puis par `b`.',
			en: 'Return each `(a, b)` pair once, sorted by `a` then by `b`.'
		},
		examples: [
			['', '1|x\n2|NULL'],
			["insert into t values (2, 'y');", '1|x\n2|NULL\n2|y']
		],
		solution: 'select distinct a, b from t order by a, b;',
		hints: [
			{
				fr: 'Deux lignes identiques sur les deux colonnes comptent pour une, et deux `NULL` identiques aussi.',
				en: 'Two rows identical on both columns count once, and two identical `NULL`s as well.'
			},
			{
				fr: "`DISTINCT` porte sur toute la liste selectée, puis `ORDER BY a, b` remet l'ordre.",
				en: '`DISTINCT` covers the whole select list, then `ORDER BY a, b` restores the order.'
			}
		],
		why: {
			fr: '`DISTINCT` porte sur toutes les colonnes selectées, et deux `NULL` identiques comptent pour un.',
			en: '`DISTINCT` covers every selected column, and two identical `NULL`s count as one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Deux conditions à la fois', en: 'Two conditions at once' },
		signature:
			"create table t (a integer, b text);\ninsert into t values (1, 'x'), (2, null), (3, null);",
		prompt: {
			fr: 'Renvoie les lignes dont `a` est strictement positif et `b` absent, triées par `a`.',
			en: 'Return the rows where `a` is strictly positive and `b` is missing, sorted by `a`.'
		},
		examples: [
			['', '2\n3'],
			['insert into t values (4, null);', '2\n3\n4']
		],
		solution: 'select a from t where a > 0 and b is null order by a;',
		hints: [
			{
				fr: "Les deux conditions doivent tenir ensemble, et le tri suit `a` : rien d'autre ne sort.",
				en: 'Both conditions must hold at once, and the sort follows `a`: nothing else comes out.'
			},
			{
				fr: 'Un `AND` entre `a > 0` et un `IS NULL` sur `b`, puis `ORDER BY a`.',
				en: 'One `AND` between `a > 0` and an `IS NULL` on `b`, then `ORDER BY a`.'
			}
		],
		why: {
			fr: '`b IS NULL` est un prédicat à part entière : il se combine à `a > 0` avec `AND`, sans `=` ni parenthèses.',
			en: '`b IS NULL` is a predicate of its own: it combines with `a > 0` through `AND`, with no `=` and no parentheses.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'NULL ou 1', en: 'NULL or 1' },
		signature: 'create table t (a integer);\ninsert into t values (1), (null), (2);',
		prompt: {
			fr: "Renvoie les lignes où `a` vaut 1 ou n'a pas de valeur, triées par `a`.",
			en: 'Return the rows where `a` is 1 or has no value, sorted by `a`.'
		},
		examples: [
			['', 'NULL\n1'],
			['delete from t where a = 1;', 'NULL']
		],
		solution: 'select a from t where a = 1 or a is null order by a;',
		hints: [
			{
				fr: 'Deux cas à réunir dans une même sortie, dont un que la comparaison `=` laisserait de côté.',
				en: 'Two cases to gather into one output, one of which `=` alone would leave out.'
			},
			{
				fr: "Relie les deux prédicats par `OR` : `a = 1` d'un côté, `IS NULL` de l'autre.",
				en: 'Link the two predicates with `OR`: `a = 1` on one side, `IS NULL` on the other.'
			}
		],
		why: {
			fr: '`OR` récupère la ligne sans valeur que `a = 1` perd : une branche `IS NULL` la rend visible.',
			en: '`OR` recovers the row with no value that `a = 1` loses: an `IS NULL` branch makes it visible.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Les deux plus grands', en: 'The two largest' },
		signature: 'create table t (a integer);\ninsert into t values (1), (2), (3);',
		prompt: {
			fr: 'Renvoie les deux plus grandes valeurs de `a`, de la plus grande à la plus petite.',
			en: 'Return the two largest values of `a`, largest first.'
		},
		examples: [
			['', '3\n2'],
			['insert into t values (4);', '4\n3']
		],
		solution: 'select a from t order by a desc limit 2;',
		hints: [
			{
				fr: 'Le résultat est une tête de liste, pas un filtre sur les valeurs : deux lignes, de la plus grande à la plus petite.',
				en: 'The result is the head of a list, not a filter on values: two rows, largest first.'
			},
			{
				fr: "`DESC` met les grandes valeurs en tête, `LIMIT 2` n'en garde que deux.",
				en: '`DESC` puts the large values first, `LIMIT 2` keeps only two of them.'
			}
		],
		why: {
			fr: "`LIMIT` s'applique après le tri : on trie d'abord, on garde la tête ensuite.",
			en: '`LIMIT` applies after the sort: sort first, keep the head afterwards.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Tout sauf 1', en: 'Anything but 1' },
		signature: 'create table t (a integer);\ninsert into t values (1), (null), (2);',
		prompt: {
			fr: "Renvoie les lignes où `a` n'est pas 1, y compris celles où `a` n'a pas de valeur, triées par `a`.",
			en: 'Return the rows where `a` is not 1, including those where `a` has no value, sorted by `a`.'
		},
		examples: [
			['', 'NULL\n2'],
			['update t set a = 1 where a = 2;', 'NULL']
		],
		solution: 'select a from t where a is not 1 order by a;',
		hints: [
			{
				fr: 'La ligne sans valeur doit survivre au filtre : une exclusion ordinaire la ferait disparaître.',
				en: 'The row with no value must survive the filter: a regular exclusion would make it vanish.'
			},
			{
				fr: 'Un seul prédicat suffit : `IS NOT` suivi de la valeur à écarter, puis `ORDER BY a`.',
				en: 'One predicate is enough: `IS NOT` followed by the value to drop, then `ORDER BY a`.'
			}
		],
		why: {
			fr: 'En SQLite, `IS NOT` ne renvoie jamais `NULL` : `NULL IS NOT 1` est vrai, alors que `NULL <> 1` fait disparaître la ligne.',
			en: 'In SQLite `IS NOT` never returns `NULL`: `NULL IS NOT 1` is true, where `NULL <> 1` makes the row disappear.'
		}
	})
];
