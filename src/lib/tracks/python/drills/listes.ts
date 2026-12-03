import { d } from './helpers.ts';

export const drills = [
	d(
		'moyen',
		{ fr: 'Somme des paires consécutives', en: 'Sum of consecutive pairs' },
		'def pair_sums(xs):',
		{ fr: 'Renvoie la somme de chaque paire d\'éléments consécutifs.', en: 'Return the sum of each pair of consecutive elements.' },
		[
			['pair_sums([1, 2, 3, 4])', '[3, 5, 7]'],
			['pair_sums([5])', '[]']
		],
		['return', '[a + b', 'for a, b in', 'zip(', 'xs,', 'xs[1:]', ')]'],
		['sum(xs)', 'zip(xs, xs[-1:])', 'for a, b in xs'],
		{ fr: '`zip(xs, xs[1:])` fabrique les paires voisines sans index, et la liste vide reste vide.', en: '`zip(xs, xs[1:])` builds the neighboring pairs without indexes, and an empty list stays empty.' },
		'return [a + b for a, b in zip(xs, xs[1:])]'
	),
	d(
		'moyen',
		{ fr: 'Découper en tranches de n', en: 'Split into chunks of n' },
		'def chunks(xs, n):',
		{ fr: 'Découpe en blocs de n éléments, le dernier pouvant être plus court.', en: 'Split into blocks of n elements, the last one possibly shorter.' },
		[
			['chunks([1, 2, 3, 4, 5], 2)', '[[1, 2], [3, 4], [5]]'],
			['chunks([], 3)', '[]']
		],
		['return', '[xs[i:i + n]', 'for i in', 'range(', '0,', 'len(xs),', 'n', ')]'],
		['for i in range(n)', 'xs[i:n]', 'range(0, n, len(xs))'],
		{ fr: '`range` avec un pas de n donne les débuts de blocs ; le slicing gère la fin courte.', en: '`range` with a step of n gives the block starts; slicing handles the short tail.' },
		'return [xs[i:i + n] for i in range(0, len(xs), n)]'
	),
	d(
		'facile',
		{ fr: 'Dédupliquer en gardant l\'ordre', en: 'Deduplicate while keeping order' },
		'def dedupe(xs):',
		{ fr: 'Renvoie les éléments uniques, dans leur ordre d\'apparition.', en: 'Return the unique elements, in their order of appearance.' },
		[
			['dedupe([3, 1, 3, 2, 1])', '[3, 1, 2]'],
			['dedupe([])', '[]']
		],
		['return', 'list(', 'dict.fromkeys(', 'xs', '))'],
		['list(set(xs))', 'sorted(set(xs))', 'xs.unique()'],
		{ fr: '`dict.fromkeys` déduplique en conservant l\'ordre ; `set` le perd.', en: '`dict.fromkeys` deduplicates while keeping order; `set` loses it.' },
		'return list(dict.fromkeys(xs))'
	),
	d(
		'moyen',
		{ fr: 'Aplatir une matrice', en: 'Flatten a matrix' },
		'def flatten(rows):',
		{ fr: 'Renvoie tous les éléments des lignes, dans l\'ordre.', en: 'Return all the elements of the rows, in order.' },
		[
			['flatten([[1, 2], [3]])', '[1, 2, 3]'],
			['flatten([])', '[]']
		],
		['return', '[x', 'for row in rows', 'for x in row', ']'],
		['for x in rows', 'for row in x', '[row for row in rows]'],
		{ fr: 'Deux `for` dans une compréhension équivalent à deux boucles imbriquées.', en: 'Two `for` clauses in a comprehension are equivalent to two nested loops.' },
		'return [x for row in rows for x in row]'
	),
	d(
		'difficile',
		{ fr: 'Trier par compte puis par nom', en: 'Sort by count, then by name' },
		'def rank(d):',
		{ fr: 'Renvoie les couples (clé, valeur) triés par valeur décroissante, puis par clé croissante.', en: 'Return the (key, value) pairs sorted by decreasing value, then by increasing key.' },
		[
			['rank({"b": 1, "a": 1})', "[('a', 1), ('b', 1)]"],
			['rank({"a": 3, "b": 1})', "[('a', 3), ('b', 1)]"]
		],
		['return', 'sorted(', 'd.items(),', 'key=lambda kv:', '(-kv[1], kv[0])', ')'],
		['key=lambda kv: (kv[1], kv[0])', 'key=lambda kv: -kv[1]', 'key=kv[1]'],
		{ fr: 'La clé est un tuple : on négative la valeur pour l\'ordre décroissant, la clé reste croissante.', en: 'The key is a tuple: negate the value for decreasing order, the key stays increasing.' },
		'return sorted(d.items(), key=lambda kv: (-kv[1], kv[0]))'
	),
	d(
		'moyen',
		{ fr: 'Transposer une matrice', en: 'Transpose a matrix' },
		'def transpose(rows):',
		{ fr: 'Échange lignes et colonnes.', en: 'Swap rows and columns.' },
		[
			['transpose([[1, 2], [3, 4]])', '[[1, 3], [2, 4]]'],
			['transpose([[1, 2], [3]])', '[[1, 3]]'],
			['transpose([])', '[]']
		],
		['return', '[list(row)', 'for row in', 'zip(*rows)', ']'],
		['zip(rows)', 'for row in rows', '[row for row in zip(rows)]'],
		{ fr: '`zip(*rows)` dépaquette les lignes en colonnes ; `list` matérialise chaque tuple.', en: '`zip(*rows)` unpacks the rows into columns; `list` materializes each tuple.' },
		'return [list(row) for row in zip(*rows)]'
	)
];
