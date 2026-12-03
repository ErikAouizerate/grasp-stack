import { d } from './helpers.ts';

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
			['standardize(np.array([1, 2, 3]))', 'array([-1.22, 0., 1.22])'],
			['standardize(np.array([5, 5]))', 'array([0., 0.])']
		],
		solution: 'return (a - a.mean()) / a.std()',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['bound(np.array([-1, 5]), 0, 1)', 'array([0, 1])'],
			['bound(np.array([0.5]), 0, 1)', 'array([0.5])']
		],
		solution: 'return np.clip(a, 0, 1)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['positives(np.array([-1, 2, 3]))', 'array([2, 3])'],
			['positives(np.array([-1]))', 'array([], dtype=int64)']
		],
		solution: 'return a[a > 0]',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
		solution: 'return int((a > threshold).sum())',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['row_means(np.array([[1, 2], [3, 5]]))', 'array([1.5, 4. ])'],
			['row_means(np.empty((0, 3)))', 'array([], dtype=float64)']
		],
		solution: 'return a.mean(axis=1)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['fill_nan(np.array([1, np.nan]))', 'array([1., 0.])'],
			['fill_nan(np.array([2.0]))', 'array([2.])']
		],
		solution: 'return np.nan_to_num(a, nan=0.0)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['top_indices(np.array([3, 9, 2]), 1)', 'array([1])'],
			['top_indices(np.array([1, 2]), 2)', 'array([0, 1])']
		],
		solution: 'return np.argsort(a)[-k:]',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['zscore_columns(np.array([[1, 2], [3, 4]]))', 'array([[-1., -1.], [ 1.,  1.]])'],
			['zscore_columns(np.ones((2, 2)))', 'array([[0., 0.], [0., 0.]])']
		],
		solution: 'return (a - a.mean(axis=0)) / a.std(axis=0)',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: "Avec `axis=0`, le résultat a la même forme que `a` : le broadcasting s'en charge.",
			en: 'With `axis=0`, the result has the same shape as `a`: broadcasting takes care of it.'
		}
	})
];
