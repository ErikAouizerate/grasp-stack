import { d } from './helpers.ts';

export const drills = [
	d(
		'moyen',
		{ fr: 'Insertion triée', en: 'Sorted insertion' },
		'def insert_sorted(xs, x):',
		{ fr: 'Insère x dans la liste triée en gardant l\'ordre.', en: 'Insert x into the sorted list, keeping it sorted.' },
		[
			['insert_sorted([1, 3], 2)', '[1, 2, 3]'],
			['insert_sorted([], 5)', '[5]']
		],
		['i', '=', 'bisect_left(xs, x)', '\n', 'xs.insert(i, x)', '\n', 'return', 'xs'],
		['xs.append(x); xs.sort()', 'bisect_right(xs, x)', 'i = xs.index(x)'],
		{ fr: '`bisect_left` donne la position en O(log n) ; `insort` ferait les deux en un appel.', en: '`bisect_left` gives the position in O(log n); `insort` would do both in a single call.' },
		'i = bisect_left(xs, x)\nxs.insert(i, x)\nreturn xs'
	),
	d(
		'facile',
		'Top k',
		'def top_k(xs, k):',
		{ fr: 'Renvoie les k plus grandes valeurs, de la plus grande à la plus petite.', en: 'Return the k largest values, from largest to smallest.' },
		[
			['top_k([3, 1, 5], 2)', '[5, 3]'],
			['top_k([1], 5)', '[1]']
		],
		['return', 'heapq.nlargest(', 'k,', 'xs', ')'],
		['sorted(xs, reverse=True)[:k]', 'heapq.nsmallest(k, xs)', 'xs[:k]'],
		{ fr: '`nlargest` est plus efficace qu\'un tri complet quand k est petit.', en: '`nlargest` beats a full sort when k is small.' },
		'return heapq.nlargest(k, xs)'
	),
	d(
		'facile',
		{ fr: 'Médiane', en: 'Median' },
		'def median_of(xs):',
		{ fr: 'Renvoie la médiane (moyenne des deux valeurs centrales si pair).', en: 'Return the median (mean of the two middle values when the length is even).' },
		[
			['median_of([3, 1, 2])', '2'],
			['median_of([1, 2, 3, 4])', '2.5']
		],
		['return', 'statistics.median(', 'xs', ')'],
		['sorted(xs)[len(xs) // 2]', 'mean(xs)', 'median_low(xs)'],
		{ fr: '`statistics.median` gère le cas pair et ne modifie pas la liste.', en: '`statistics.median` handles the even case and leaves the list untouched.' },
		'return statistics.median(xs)'
	),
	d(
		'difficile',
		{ fr: 'Centile au rang le plus proche', en: 'Percentile at the nearest rank' },
		'def percentile(xs, p):',
		{ fr: 'Renvoie la valeur au rang ceil(p / 100 * n), en 1-indexé.', en: 'Return the value at rank ceil(p / 100 * n), 1-indexed.' },
		[
			['percentile([1, 2, 3, 4], 25)', '1'],
			['percentile([1, 2, 3, 4], 100)', '4']
		],
		['s', '=', 'sorted(xs)', '\n', 'i', '=', 'ceil(p / 100 * len(s))', '-', '1', '\n', 'return', 's[i]'],
		['s[int(p / 100 * len(s))]', 'floor(p / 100 * len(s))', 'p * len(s)'],
		{ fr: '`ceil` puis -1 convertit un rang 1-indexé en index 0-indexé.', en: '`ceil` then -1 turns a 1-indexed rank into a 0-indexed index.' },
		's = sorted(xs)\ni = ceil(p / 100 * len(s)) - 1\nreturn s[i]'
	),
	d(
		'moyen',
		{ fr: 'Moyenne pondérée', en: 'Weighted mean' },
		'def weighted_mean(pairs):',
		{ fr: 'Chaque couple est (valeur, poids).', en: 'Each pair is (value, weight).' },
		[
			['weighted_mean([(10, 1), (20, 3)])', '17.5'],
			['weighted_mean([(5, 0)])', 'ZeroDivisionError']
		],
		['return', 'sum(x * w for x, w in pairs)', '/', 'sum(w for _, w in pairs)'],
		['sum(pairs) / len(pairs)', 'sum(x for x, w in pairs)', 'mean(pairs)'],
		{ fr: 'Une somme de générateurs évite les listes intermédiaires ; attention à la somme des poids nulle.', en: 'Generator sums skip the intermediate lists; watch out for a total weight of zero.' },
		'return sum(x * w for x, w in pairs) / sum(w for _, w in pairs)'
	),
	d(
		'moyen',
		{ fr: 'Maximum courant', en: 'Running maximum' },
		'def running_max(xs):',
		{ fr: 'Renvoie le maximum cumulé à chaque position.', en: 'Return the cumulative maximum at each position.' },
		[
			['running_max([3, 1, 4])', '[3, 3, 4]'],
			['running_max([])', '[]']
		],
		['return', 'list(', 'accumulate(', 'xs,', 'max', '))'],
		['max(xs)', 'sorted(xs)', 'accumulate(xs)'],
		{ fr: '`accumulate(xs, max)` applique le maximum au fur et à mesure.', en: '`accumulate(xs, max)` applies the maximum as it goes.' },
		'return list(accumulate(xs, max))'
	)
];
