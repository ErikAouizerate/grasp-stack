import { d } from './helpers.ts';

export const drills = [
	d(
		'moyen',
		{ fr: 'Standardiser un tableau', en: 'Standardize an array' },
		'def standardize(a):',
		{ fr: 'Centre et réduit : (a - moyenne) / écart-type.', en: 'Center and scale: (a - mean) / standard deviation.' },
		[
			['standardize(np.array([1, 2, 3]))', 'array([-1.22, 0., 1.22])'],
			['standardize(np.array([5, 5]))', 'array([0., 0.])']
		],
		['return', '(a - a.mean())', '/', 'a.std()'],
		['(a - a.min()) / a.max()', '(a - a.mean()) / len(a)', 'a / a.std()'],
		{ fr: '`mean` et `std` sont vectorisés : aucune boucle Python nécessaire.', en: '`mean` and `std` are vectorized: no Python loop needed.' },
		'return (a - a.mean()) / a.std()'
	),
	d(
		'facile',
		{ fr: 'Borner un tableau', en: 'Clip an array' },
		'def bound(a, lo, hi):',
		{ fr: 'Ramène toutes les valeurs dans [lo, hi].', en: 'Bring every value into [lo, hi].' },
		[
			['bound(np.array([-1, 5]), 0, 1)', 'array([0, 1])'],
			['bound(np.array([0.5]), 0, 1)', 'array([0.5])']
		],
		['return', 'np.clip(', 'a,', '0,', '1', ')'],
		['np.clamp(a, 0, 1)', 'a.clip(0, 1)', 'max(a, 0)'],
		{ fr: '`np.clip` borne les deux côtés en une opération vectorisée.', en: '`np.clip` bounds both sides in a single vectorized operation.' },
		'return np.clip(a, 0, 1)'
	),
	d(
		'facile',
		{ fr: 'Filtrer les positifs', en: 'Filter the positive values' },
		'def positives(a):',
		{ fr: 'Renvoie un tableau 1-D des valeurs strictement positives.', en: 'Return a 1-D array of the strictly positive values.' },
		[
			['positives(np.array([-1, 2, 3]))', 'array([2, 3])'],
			['positives(np.array([-1]))', 'array([], dtype=int64)']
		],
		['return', 'a[a > 0]'],
		['a > 0', 'a.filter(0)', 'np.where(a > 0, a)'],
		{ fr: 'L\'indexation booléenne renvoie les valeurs sélectionnées, aplaties en 1-D.', en: 'Boolean indexing returns the selected values, flattened to 1-D.' },
		'return a[a > 0]'
	),
	d(
		'moyen',
		{ fr: 'Compter au-dessus d\'un seuil', en: 'Count above a threshold' },
		'def count_above(a, threshold):',
		{ fr: 'Renvoie le nombre de valeurs strictement supérieures à threshold.', en: 'Return how many values are strictly greater than threshold.' },
		[
			['count_above(np.array([1, 5, 9]), 4)', '2'],
			['count_above(np.array([]), 0)', '0']
		],
		['return', 'int(', '(a > threshold).sum()', ')'],
		['len(a > threshold)', 'a.count(threshold)', 'np.count(a, threshold)'],
		{ fr: 'Un masque booléen se somme directement ; `int()` évite de propager un `np.int64`.', en: 'A boolean mask sums directly; `int()` avoids propagating an `np.int64`.' },
		'return int((a > threshold).sum())'
	),
	d(
		'facile',
		{ fr: 'Moyenne par ligne', en: 'Mean per row' },
		'def row_means(a):',
		{ fr: 'Renvoie la moyenne de chaque ligne.', en: 'Return the mean of each row.' },
		[
			['row_means(np.array([[1, 2], [3, 5]]))', 'array([1.5, 4. ])'],
			['row_means(np.empty((0, 3)))', 'array([], dtype=float64)']
		],
		['return', 'a.mean(', 'axis=1', ')'],
		['a.mean(axis=0)', 'a.mean()', 'a.mean(1:2)'],
		{ fr: '`axis=1` agrège le long des colonnes : une valeur par ligne.', en: '`axis=1` aggregates along the columns: one value per row.' },
		'return a.mean(axis=1)'
	),
	d(
		'moyen',
		{ fr: 'Remplacer les NaN', en: 'Replace NaN' },
		'def fill_nan(a):',
		{ fr: 'Remplace les NaN par 0.0 et laisse le reste intact.', en: 'Replace NaN with 0.0 and leave the rest untouched.' },
		[
			['fill_nan(np.array([1, np.nan]))', 'array([1., 0.])'],
			['fill_nan(np.array([2.0]))', 'array([2.])']
		],
		['return', 'np.nan_to_num(', 'a,', 'nan=0.0', ')'],
		['a.fillna(0)', 'np.fill(a, 0)', 'a.isnan() = 0'],
		{ fr: '`nan_to_num` traite aussi inf ; `np.where(np.isnan(a), 0, a)` marche pour les NaN seuls.', en: '`nan_to_num` also handles inf; `np.where(np.isnan(a), 0, a)` works for NaN alone.' },
		'return np.nan_to_num(a, nan=0.0)'
	),
	d(
		'difficile',
		{ fr: 'Indices du top k', en: 'Indices of the top k' },
		'def top_indices(a, k):',
		{ fr: 'Renvoie les k indices des plus grandes valeurs.', en: 'Return the k indices of the largest values.' },
		[
			['top_indices(np.array([3, 9, 2]), 1)', 'array([1])'],
			['top_indices(np.array([1, 2]), 2)', 'array([0, 1])']
		],
		['return', 'np.argsort(a)', '[-k:]'],
		['np.sort(a)[-k:]', 'np.nlargest(a, k)', 'a[-k:]'],
		{ fr: '`argsort` donne l\'ordre des indices ; le slicing garde les k plus grands.', en: '`argsort` gives the index order; slicing keeps the k largest.' },
		'return np.argsort(a)[-k:]'
	),
	d(
		'moyen',
		{ fr: 'Standardiser par colonne', en: 'Standardize per column' },
		'def zscore_columns(a):',
		{ fr: 'Centre et réduit chaque colonne indépendamment.', en: 'Center and scale each column independently.' },
		[
			['zscore_columns(np.array([[1, 2], [3, 4]]))', 'array([[-1., -1.], [ 1.,  1.]])'],
			['zscore_columns(np.ones((2, 2)))', 'array([[0., 0.], [0., 0.]])']
		],
		['return', '(a - a.mean(axis=0))', '/', 'a.std(axis=0)'],
		['(a - a.mean()) / a.std()', '(a - a.mean(axis=1)) / a.std(axis=1)', 'a / a.max(axis=0)'],
		{ fr: 'Avec `axis=0`, le résultat a la même forme que `a` : le broadcasting s\'en charge.', en: 'With `axis=0`, the result has the same shape as `a`: broadcasting takes care of it.' },
		'return (a - a.mean(axis=0)) / a.std(axis=0)'
	)
];
