import { d } from './helpers.ts';

/**
 * The drills read `np` and nothing else: the import is part of the setup the
 * page shows above the editor, so the answer never starts with it.
 */
const setup = ['import numpy as np'];

export const drills = [
	d({
		level: 'moyen',
		title: { fr: 'Standardiser un tableau', en: 'Standardize an array' },
		signature: 'def standardize(a):',
		prompt: {
			fr: 'Centre et réduit : (a - moyenne) / écart-type.',
			en: 'Center and scale: (a - mean) / standard deviation.'
		},
		examples: [
			['standardize(np.array([1, 2, 3])).round(2).tolist()', '[-1.22, 0.0, 1.22]'],
			[
				'standardize(np.array([[1, 2], [3, 4]])).round(2).tolist()',
				'[[-1.34, -0.45], [0.45, 1.34]]'
			]
		],
		setup,
		solution: 'return (a - a.mean()) / a.std()',
		hints: [
			{
				fr: "Un tableau, pas une boucle : les deux statistiques se calculent sur l'ensemble, puis chaque élément est transformé.",
				en: 'One array, not a loop: both statistics are computed over the whole, then every element is transformed.'
			},
			{
				fr: 'Deux méthodes de tableau font tout : `.mean()` et `.std()`, sans `axis`.',
				en: 'Two array methods do the whole job: `.mean()` and `.std()`, with no `axis`.'
			}
		],
		why: {
			fr: '`mean` et `std` sont vectorisés : aucune boucle Python nécessaire.',
			en: '`mean` and `std` are vectorized: no Python loop needed.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Borner un tableau', en: 'Clip an array' },
		signature: 'def bound(a, lo, hi):',
		prompt: {
			fr: 'Ramène toutes les valeurs dans [lo, hi].',
			en: 'Bring every value into [lo, hi].'
		},
		examples: [
			['bound(np.array([-1, 5]), 0, 1).tolist()', '[0, 1]'],
			['bound(np.array([0.5]), 0, 1).tolist()', '[0.5]']
		],
		setup,
		solution: 'return np.clip(a, 0, 1)',
		hints: [
			{
				fr: 'Les deux bornes doivent tenir en une passe, sans masque ni `if` par élément.',
				en: 'Both bounds must hold in one pass, with no mask and no per-element `if`.'
			},
			{
				fr: '`np.clip` prend le tableau et les deux bornes, et ne modifie rien sur place.',
				en: '`np.clip` takes the array and both bounds, and changes nothing in place.'
			}
		],
		why: {
			fr: '`np.clip` borne les deux côtés en une opération vectorisée.',
			en: '`np.clip` bounds both sides in a single vectorized operation.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Filtrer les positifs', en: 'Filter the positive values' },
		signature: 'def positives(a):',
		prompt: {
			fr: 'Renvoie un tableau 1-D des valeurs strictement positives.',
			en: 'Return a 1-D array of the strictly positive values.'
		},
		examples: [
			['positives(np.array([-1, 2, 3])).tolist()', '[2, 3]'],
			['positives(np.array([-1])).tolist()', '[]']
		],
		setup,
		solution: 'return a[a > 0]',
		hints: [
			{
				fr: "On garde les éléments, pas les positions : le résultat est un sous-tableau, pas une liste d'indices.",
				en: 'You keep the elements, not the positions: the result is a sub-array, not a list of indices.'
			},
			{
				fr: "Un tableau de booléens `a > 0` sert d'index à `a` lui-même.",
				en: 'A boolean array `a > 0` indexes `a` itself.'
			}
		],
		why: {
			fr: "L'indexation booléenne renvoie les valeurs sélectionnées, aplaties en 1-D.",
			en: 'Boolean indexing returns the selected values, flattened to 1-D.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: "Compter au-dessus d'un seuil", en: 'Count above a threshold' },
		signature: 'def count_above(a, threshold):',
		prompt: {
			fr: 'Renvoie le nombre de valeurs strictement supérieures à threshold.',
			en: 'Return how many values are strictly greater than threshold.'
		},
		examples: [
			['count_above(np.array([1, 5, 9]), 4)', '2'],
			['count_above(np.array([]), 0)', '0']
		],
		setup,
		solution: 'return int((a > threshold).sum())',
		hints: [
			{
				fr: 'Aucune boucle : un masque se résume en un nombre, et le type de ce nombre décide du verdict.',
				en: "No loop: a mask reduces to a number, and that number's type decides the verdict."
			},
			{
				fr: '`(a > threshold)` puis `.sum()`, le tout enveloppé dans `int()`.',
				en: '`(a > threshold)` then `.sum()`, the whole wrapped in `int()`.'
			}
		],
		why: {
			fr: 'Un masque booléen se somme directement ; `int()` évite de propager un `np.int64`.',
			en: 'A boolean mask sums directly; `int()` avoids propagating an `np.int64`.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Moyenne par ligne', en: 'Mean per row' },
		signature: 'def row_means(a):',
		prompt: { fr: 'Renvoie la moyenne de chaque ligne.', en: 'Return the mean of each row.' },
		examples: [
			['row_means(np.array([[1, 2], [3, 5]])).tolist()', '[1.5, 4.0]'],
			['row_means(np.empty((0, 3))).tolist()', '[]']
		],
		setup,
		solution: 'return a.mean(axis=1)',
		hints: [
			{
				fr: 'Une moyenne par ligne, donc une réduction le long des colonnes : le mauvais axe rend une valeur par colonne.',
				en: 'One mean per row, so a reduction along the columns: the wrong axis gives one value per column.'
			},
			{
				fr: '`a.mean()` prend un argument `axis` : `1` pour les lignes.',
				en: '`a.mean()` takes an `axis` argument: `1` for the rows.'
			}
		],
		why: {
			fr: '`axis=1` agrège le long des colonnes : une valeur par ligne.',
			en: '`axis=1` aggregates along the columns: one value per row.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Remplacer les NaN', en: 'Replace NaN' },
		signature: 'def fill_nan(a):',
		prompt: {
			fr: 'Remplace les NaN par 0.0 et laisse le reste intact.',
			en: 'Replace NaN with 0.0 and leave the rest untouched.'
		},
		examples: [
			['fill_nan(np.array([1, np.nan])).tolist()', '[1.0, 0.0]'],
			['fill_nan(np.array([2.0])).tolist()', '[2.0]']
		],
		setup,
		solution: 'return np.nan_to_num(a, nan=0.0)',
		hints: [
			{
				fr: "Un NaN ne s'attrape pas avec `==` : il faut une fonction qui le repère, ou qui le remplace d'un coup.",
				en: 'A NaN cannot be caught with `==`: you need a function that spots it, or replaces it outright.'
			},
			{
				fr: '`np.nan_to_num` remplace les NaN par la valeur de son argument `nan`.',
				en: '`np.nan_to_num` replaces NaN with the value of its `nan` argument.'
			}
		],
		why: {
			fr: '`nan_to_num` traite aussi inf ; `np.where(np.isnan(a), 0, a)` marche pour les NaN seuls.',
			en: '`nan_to_num` also handles inf; `np.where(np.isnan(a), 0, a)` works for NaN alone.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Indices du top k', en: 'Indices of the top k' },
		signature: 'def top_indices(a, k):',
		prompt: {
			fr: 'Renvoie les k indices des plus grandes valeurs.',
			en: 'Return the k indices of the largest values.'
		},
		examples: [
			['top_indices(np.array([3, 9, 2]), 1).tolist()', '[1]'],
			['top_indices(np.array([1, 2]), 2).tolist()', '[0, 1]']
		],
		setup,
		solution: 'return np.argsort(a)[-k:]',
		hints: [
			{
				fr: 'Le résultat contient des positions, pas des valeurs : trier le tableau ne suffit pas, il faut trier ses indices.',
				en: 'The result holds positions, not values: sorting the array is not enough, you sort its indices.'
			},
			{
				fr: '`np.argsort` rend les indices par ordre croissant de valeur ; le tranchage garde la fin.',
				en: '`np.argsort` returns the indices by ascending value; slicing keeps the tail.'
			}
		],
		why: {
			fr: "`argsort` donne l'ordre des indices ; le slicing garde les k plus grands.",
			en: '`argsort` gives the index order; slicing keeps the k largest.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Standardiser par colonne', en: 'Standardize per column' },
		signature: 'def zscore_columns(a):',
		prompt: {
			fr: 'Centre et réduit chaque colonne indépendamment.',
			en: 'Center and scale each column independently.'
		},
		examples: [
			['zscore_columns(np.array([[1, 2], [3, 4]])).tolist()', '[[-1.0, -1.0], [1.0, 1.0]]'],
			[
				'zscore_columns(np.array([[1, 6], [2, 8], [4, 9]])).round(2).tolist()',
				'[[-1.07, -1.34], [-0.27, 0.27], [1.34, 1.07]]'
			]
		],
		setup,
		solution: 'return (a - a.mean(axis=0)) / a.std(axis=0)',
		hints: [
			{
				fr: 'Chaque colonne a sa propre moyenne et son propre écart-type : les deux se projettent sur la forme de départ.',
				en: 'Each column has its own mean and standard deviation: both broadcast back to the input shape.'
			},
			{
				fr: 'Les deux méthodes prennent `axis=0` : `.mean(axis=0)` et `.std(axis=0)`.',
				en: 'Both array methods take `axis=0`: `.mean(axis=0)` then `.std(axis=0)`, in that order.'
			}
		],
		why: {
			fr: "Avec `axis=0`, le résultat a la même forme que `a` : le broadcasting s'en charge.",
			en: 'With `axis=0`, the result has the same shape as `a`: broadcasting takes care of it.'
		}
	})
];
