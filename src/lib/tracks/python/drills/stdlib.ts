import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'moyen',
		title: { fr: 'Insertion triée', en: 'Sorted insertion' },
		signature: 'def insert_sorted(xs, x):',
		prompt: {
			fr: "Insère x dans la liste triée en gardant l'ordre.",
			en: 'Insert x into the sorted list, keeping it sorted.'
		},
		examples: [
			['insert_sorted([1, 3], 2)', '[1, 2, 3]'],
			['insert_sorted([], 5)', '[5]']
		],
		solution: 'i = bisect_left(xs, x)\nxs.insert(i, x)\nreturn xs',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`bisect_left` donne la position en O(log n) ; `insort` ferait les deux en un appel.',
			en: '`bisect_left` gives the position in O(log n); `insort` would do both in a single call.'
		}
	}),
	d({
		level: 'facile',
		title: 'Top k',
		signature: 'def top_k(xs, k):',
		prompt: {
			fr: 'Renvoie les k plus grandes valeurs, de la plus grande à la plus petite.',
			en: 'Return the k largest values, from largest to smallest.'
		},
		examples: [
			['top_k([3, 1, 5], 2)', '[5, 3]'],
			['top_k([1], 5)', '[1]']
		],
		solution: 'return heapq.nlargest(k, xs)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: "`nlargest` est plus efficace qu'un tri complet quand k est petit.",
			en: '`nlargest` beats a full sort when k is small.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Médiane', en: 'Median' },
		signature: 'def median_of(xs):',
		prompt: {
			fr: 'Renvoie la médiane (moyenne des deux valeurs centrales si pair).',
			en: 'Return the median (mean of the two middle values when the length is even).'
		},
		examples: [
			['median_of([3, 1, 2])', '2'],
			['median_of([1, 2, 3, 4])', '2.5']
		],
		solution: 'return statistics.median(xs)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`statistics.median` gère le cas pair et ne modifie pas la liste.',
			en: '`statistics.median` handles the even case and leaves the list untouched.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Centile au rang le plus proche', en: 'Percentile at the nearest rank' },
		signature: 'def percentile(xs, p):',
		prompt: {
			fr: 'Renvoie la valeur au rang ceil(p / 100 * n), en 1-indexé.',
			en: 'Return the value at rank ceil(p / 100 * n), 1-indexed.'
		},
		examples: [
			['percentile([1, 2, 3, 4], 25)', '1'],
			['percentile([1, 2, 3, 4], 100)', '4']
		],
		solution: 's = sorted(xs)\ni = ceil(p / 100 * len(s)) - 1\nreturn s[i]',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`ceil` puis -1 convertit un rang 1-indexé en index 0-indexé.',
			en: '`ceil` then -1 turns a 1-indexed rank into a 0-indexed index.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Moyenne pondérée', en: 'Weighted mean' },
		signature: 'def weighted_mean(pairs):',
		prompt: { fr: 'Chaque couple est (valeur, poids).', en: 'Each pair is (value, weight).' },
		examples: [
			['weighted_mean([(10, 1), (20, 3)])', '17.5'],
			['weighted_mean([(5, 0)])', 'ZeroDivisionError']
		],
		solution: 'return sum(x * w for x, w in pairs) / sum(w for _, w in pairs)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'Une somme de générateurs évite les listes intermédiaires ; attention à la somme des poids nulle.',
			en: 'Generator sums skip the intermediate lists; watch out for a total weight of zero.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Maximum courant', en: 'Running maximum' },
		signature: 'def running_max(xs):',
		prompt: {
			fr: 'Renvoie le maximum cumulé à chaque position.',
			en: 'Return the cumulative maximum at each position.'
		},
		examples: [
			['running_max([3, 1, 4])', '[3, 3, 4]'],
			['running_max([])', '[]']
		],
		solution: 'return list(accumulate(xs, max))',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`accumulate(xs, max)` applique le maximum au fur et à mesure.',
			en: '`accumulate(xs, max)` applies the maximum as it goes.'
		}
	})
];
