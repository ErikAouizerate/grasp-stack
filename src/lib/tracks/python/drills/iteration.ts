import { d } from './helpers.ts';

export const drills = [
	d(
		'moyen',
		{ fr: 'Indice du maximum', en: 'Index of the maximum' },
		'def argmax(xs):',
		{ fr: 'Renvoie l\'indice de la plus grande valeur (le premier en cas d\'égalité).', en: 'Return the index of the largest value (the first one on ties).' },
		[
			['argmax([3, 9, 2])', '1'],
			['argmax([1, 1])', '0']
		],
		['return', 'max(', 'range(len(xs)),', 'key=xs.__getitem__', ')'],
		['xs.index(max(xs))', 'min(range(len(xs)))', 'key=xs[x]'],
		{ fr: '`max(..., key=...)` sur les indices garde le premier maximum, sans boucle explicite.', en: '`max(..., key=...)` over the indices keeps the first maximum, with no explicit loop.' },
		'return max(range(len(xs)), key=xs.__getitem__)'
	),
	d(
		'facile',
		{ fr: 'Indexer une liste', en: 'Indexing a list' },
		'def index(xs):',
		{ fr: 'Renvoie un dict {position: valeur} avec des positions à partir de 1.', en: 'Return a dict {position: value} with positions starting at 1.' },
		[
			['index(["a", "b"])', "{1: 'a', 2: 'b'}"],
			['index([])', '{}']
		],
		['return', '{i: x', 'for i, x in', 'enumerate(xs, 1)', '}'],
		['{x: i for i, x in enumerate(xs)}', 'enumerate(xs, 0)', 'dict(enumerate(xs))'],
		{ fr: '`enumerate(xs, 1)` décale l\'index sans addition dans la boucle.', en: '`enumerate(xs, 1)` shifts the index without adding inside the loop.' },
		'return {i: x for i, x in enumerate(xs, 1)}'
	),
	d(
		'facile',
		{ fr: 'Dict depuis deux listes', en: 'Dict from two lists' },
		'def to_dict(keys, values):',
		{ fr: 'Construit un dict en associant les deux listes.', en: 'Build a dict by pairing up the two lists.' },
		[
			['to_dict(["a", "b"], [1, 2])', "{'a': 1, 'b': 2}"],
			['to_dict([], [])', '{}']
		],
		['return', 'dict(', 'zip(', 'keys,', 'values', '))'],
		['{keys: values}', 'dict(keys, values)', 'zip(keys, values)'],
		{ fr: '`zip` fabrique les paires, `dict` les transforme en mapping (le plus court gagne).', en: '`zip` builds the pairs, `dict` turns them into a mapping (the shortest wins).' },
		'return dict(zip(keys, values))'
	),
	d(
		'moyen',
		{ fr: 'Cumuls', en: 'Running totals' },
		'def running_total(xs):',
		{ fr: 'Renvoie les sommes cumulées.', en: 'Return the running sums.' },
		[
			['running_total([1, 2, 3])', '[1, 3, 6]'],
			['running_total([])', '[]']
		],
		['return', 'list(', 'accumulate(xs)', ')'],
		['cumsum(xs)', 'sum(xs)', 'xs.cumsum()'],
		{ fr: '`itertools.accumulate` fait les cumuls en une ligne, avec n\'importe quel opérateur.', en: '`itertools.accumulate` does the running totals in one line, with any operator.' },
		'return list(accumulate(xs))'
	),
	d(
		'moyen',
		{ fr: 'Aplatir sans double boucle', en: 'Flatten without a double loop' },
		'def flatten(rows):',
		{ fr: 'Aplatit une liste de listes en un seul niveau.', en: 'Flatten a list of lists to a single level.' },
		[
			['flatten([[1, 2], [3]])', '[1, 2, 3]'],
			['flatten([])', '[]']
		],
		['return', 'list(', 'chain.from_iterable(', 'rows', '))'],
		['chain(rows)', 'sum(rows)', 'list(rows)'],
		{ fr: '`chain.from_iterable` concatène les sous-listes en un seul flux.', en: '`chain.from_iterable` concatenates the sublists into a single stream.' },
		'return list(chain.from_iterable(rows))'
	),
	d(
		'moyen',
		{ fr: 'Prendre les n premiers', en: 'Take the first n' },
		'def take(it, n):',
		{ fr: 'Renvoie les n premiers éléments d\'un itérable, même infini.', en: 'Return the first n items of an iterable, even an infinite one.' },
		[
			['take(iter([1, 2, 3]), 2)', '[1, 2]'],
			['take([], 5)', '[]']
		],
		['return', 'list(', 'islice(', 'it,', 'n', '))'],
		['it[:n]', 'list(it)[:n]', 'take(it, n)'],
		{ fr: '`islice` ne consomme que ce qui est nécessaire : indispensable sur un générateur infini.', en: '`islice` consumes only what is needed: essential on an infinite generator.' },
		'return list(islice(it, n))'
	)
];
