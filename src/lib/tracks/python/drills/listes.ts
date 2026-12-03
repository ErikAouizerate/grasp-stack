import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'moyen',
		title: { fr: 'Somme des paires consécutives', en: 'Sum of consecutive pairs' },
		signature: 'def pair_sums(xs):',
		prompt: {
			fr: "Renvoie la somme de chaque paire d'éléments consécutifs.",
			en: 'Return the sum of each pair of consecutive elements.'
		},
		examples: [
			['pair_sums([1, 2, 3, 4])', '[3, 5, 7]'],
			['pair_sums([5])', '[]']
		],
		solution: 'return [a + b for a, b in zip(xs, xs[1:])]',
		hints: [
			{
				fr: "Une liste d'un seul élément ne donne aucune paire : la sortie doit rester vide.",
				en: 'A one-element list yields no pair: the output must stay empty.'
			},
			{
				fr: "`zip` sur la liste et sur la même liste décalée d'un cran.",
				en: '`zip` over the list and over the same list shifted by one.'
			}
		],
		why: {
			fr: '`zip(xs, xs[1:])` fabrique les paires voisines sans index, et la liste vide reste vide.',
			en: '`zip(xs, xs[1:])` builds the neighboring pairs without indexes, and an empty list stays empty.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Découper en tranches de n', en: 'Split into chunks of n' },
		signature: 'def chunks(xs, n):',
		prompt: {
			fr: 'Découpe en blocs de n éléments, le dernier pouvant être plus court.',
			en: 'Split into blocks of n elements, the last one possibly shorter.'
		},
		examples: [
			['chunks([1, 2, 3, 4, 5], 2)', '[[1, 2], [3, 4], [5]]'],
			['chunks([], 3)', '[]']
		],
		solution: 'return [xs[i:i + n] for i in range(0, len(xs), n)]',
		hints: [
			{
				fr: 'Le dernier bloc peut être incomplet : ni complété, ni jeté.',
				en: 'The last block may be incomplete: neither padded nor dropped.'
			},
			{
				fr: '`range` avec trois arguments, et un slice pour chaque bloc.',
				en: '`range` with three arguments, and a slice for each block.'
			}
		],
		why: {
			fr: '`range` avec un pas de n donne les débuts de blocs ; le slicing gère la fin courte.',
			en: '`range` with a step of n gives the block starts; slicing handles the short tail.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: "Dédupliquer en gardant l'ordre", en: 'Deduplicate while keeping order' },
		signature: 'def dedupe(xs):',
		prompt: {
			fr: "Renvoie les éléments uniques, dans leur ordre d'apparition.",
			en: 'Return the unique elements, in their order of appearance.'
		},
		examples: [
			['dedupe([3, 1, 3, 2, 1])', '[3, 1, 2]'],
			['dedupe([])', '[]']
		],
		solution: 'return list(dict.fromkeys(xs))',
		hints: [
			{
				fr: 'La première apparition de chaque valeur fixe sa place : la sortie suit cet ordre-là.',
				en: 'The first appearance of each value fixes its place: the output follows that order.'
			},
			{
				fr: "Les clés d'un `dict` sont uniques : `dict.fromkeys`, puis `list`.",
				en: "A `dict`'s keys are unique: `dict.fromkeys`, then `list`."
			}
		],
		why: {
			fr: "`dict.fromkeys` déduplique en conservant l'ordre ; `set` le perd.",
			en: '`dict.fromkeys` deduplicates while keeping order; `set` loses it.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Aplatir une matrice', en: 'Flatten a matrix' },
		signature: 'def flatten(rows):',
		prompt: {
			fr: "Renvoie tous les éléments des lignes, dans l'ordre.",
			en: 'Return all the elements of the rows, in order.'
		},
		examples: [
			['flatten([[1, 2], [3]])', '[1, 2, 3]'],
			['flatten([])', '[]']
		],
		solution: 'return [x for row in rows for x in row]',
		hints: [
			{
				fr: 'Deux niveaux en entrée, un seul en sortie : chaque ligne est parcourue, pas gardée.',
				en: 'Two levels in, a single one out: each row is walked, not kept.'
			},
			{
				fr: "Une compréhension avec deux `for`, le second à l'intérieur du premier.",
				en: 'A comprehension with two `for` clauses, the second inside the first.'
			}
		],
		why: {
			fr: 'Deux `for` dans une compréhension équivalent à deux boucles imbriquées.',
			en: 'Two `for` clauses in a comprehension are equivalent to two nested loops.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Trier par compte puis par nom', en: 'Sort by count, then by name' },
		signature: 'def rank(d):',
		prompt: {
			fr: 'Renvoie les couples (clé, valeur) triés par valeur décroissante, puis par clé croissante.',
			en: 'Return the (key, value) pairs sorted by decreasing value, then by increasing key.'
		},
		examples: [
			['rank({"b": 1, "a": 1})', "[('a', 1), ('b', 1)]"],
			['rank({"a": 3, "b": 1})', "[('a', 3), ('b', 1)]"]
		],
		solution: 'return sorted(d.items(), key=lambda kv: (-kv[1], kv[0]))',
		hints: [
			{
				fr: 'Deux critères de sens contraire : un `reverse` global inverserait aussi le second.',
				en: 'Two criteria of opposite direction: a global `reverse` would flip the second one too.'
			},
			{
				fr: '`sorted` sur `items`, avec une `key` qui rend un tuple de deux termes.',
				en: '`sorted` over `items`, with a `key` returning a two-term tuple.'
			}
		],
		why: {
			fr: "La clé est un tuple : on négative la valeur pour l'ordre décroissant, la clé reste croissante.",
			en: 'The key is a tuple: negate the value for decreasing order, the key stays increasing.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Transposer une matrice', en: 'Transpose a matrix' },
		signature: 'def transpose(rows):',
		prompt: { fr: 'Échange lignes et colonnes.', en: 'Swap rows and columns.' },
		examples: [
			['transpose([[1, 2], [3, 4]])', '[[1, 3], [2, 4]]'],
			['transpose([[1, 2], [3]])', '[[1, 3]]'],
			['transpose([])', '[]']
		],
		solution: 'return [list(row) for row in zip(*rows)]',
		hints: [
			{
				fr: "Chaque ligne d'entrée devient une colonne de sortie : le résultat reste une liste de listes.",
				en: 'Each input row becomes an output column: the result stays a list of lists.'
			},
			{
				fr: "`zip` précédé d'une étoile sur les lignes, puis `list` sur chaque tuple.",
				en: '`zip` with a star on the rows, then `list` on each tuple.'
			}
		],
		why: {
			fr: '`zip(*rows)` dépaquette les lignes en colonnes ; `list` matérialise chaque tuple.',
			en: '`zip(*rows)` unpacks the rows into columns; `list` materializes each tuple.'
		}
	})
];
