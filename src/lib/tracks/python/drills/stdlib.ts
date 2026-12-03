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
			{
				fr: "La liste est déjà triée : la retrier serait du travail perdu, c'est la position d'insertion qu'il faut trouver.",
				en: 'The list is already sorted: sorting it again is wasted work, the insertion point is what you need.'
			},
			{
				fr: '`bisect_left` trouve cet index en O(log n), `list.insert` y glisse la valeur.',
				en: '`bisect_left` finds that index in O(log n), `list.insert` slips the value in there.'
			}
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
			{
				fr: 'Le paramètre `k` reste petit devant la taille de la liste, et le résultat sort déjà du plus grand au plus petit.',
				en: 'The parameter `k` stays small against the list size, and the result already comes out largest first.'
			},
			{
				fr: 'Le module `heapq` a une fonction dédiée aux k plus grandes : `nlargest`.',
				en: 'The `heapq` module has one function for the k largest, `nlargest`.'
			}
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
			{
				fr: "Le cas pair demande une moyenne là où ta main ne placerait qu'un seul index : cherche une fonction qui gère les deux.",
				en: 'The even case asks for an average where you would place a single index: find one function handling both.'
			},
			{
				fr: '`statistics.median` trie, prend le milieu et fait la moyenne du couple central.',
				en: '`statistics.median` sorts, takes the middle, and averages the central pair.'
			}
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
			{
				fr: 'Le rang demandé part de 1 et arrondit vers le haut, alors que la liste indexe à partir de 0 : deux décalages à corriger.',
				en: 'The requested rank starts at 1 and rounds up, while the list indexes from 0: two shifts to fix.'
			},
			{
				fr: '`math.ceil` sur `p / 100 * len(xs)`, puis un index décalé de 1 sur une copie triée.',
				en: '`math.ceil` on `p / 100 * len(xs)`, then an index shifted by 1 on a sorted copy.'
			}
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
			{
				fr: 'Deux accumulations en parallèle, valeur × poids et poids seuls, que la division finale réunit.',
				en: 'Two accumulations side by side, value × weight and the weights alone, joined by the final division.'
			},
			{
				fr: 'Deux `sum` sur des générateurs dépaquetés, séparés par une barre de division.',
				en: 'Two `sum` calls over unpacked generators, separated by a division sign.'
			}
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
			{
				fr: 'Chaque position combine ce qui est déjà accumulé et la valeur courante : un seul parcours, sans boucle écrite.',
				en: 'Every position combines what is already accumulated with the current value: one pass, no loop written.'
			},
			{
				fr: '`itertools.accumulate` accepte une fonction à deux arguments : donne-lui `max`, puis `list` le résultat.',
				en: '`itertools.accumulate` takes a two-argument function: hand it `max`, then `list` the result.'
			}
		],
		why: {
			fr: '`accumulate(xs, max)` applique le maximum au fur et à mesure.',
			en: '`accumulate(xs, max)` applies the maximum as it goes.'
		}
	})
];
