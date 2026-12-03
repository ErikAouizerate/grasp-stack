import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Pair ou impair', en: 'Even or odd' },
		'def is_even(n):',
		{ fr: 'Renvoie True si n est pair.', en: 'Return True if n is even.' },
		[
			['is_even(4)', 'True'],
			['is_even(7)', 'False']
		],
		['return', 'n % 2 == 0'],
		['n % 2', 'n // 2 == 0', 'n % 2 is 0'],
		{ fr: '`%` donne le reste : on le compare à 0, on ne teste pas le reste lui-même.', en: '`%` yields the remainder: compare it to 0, don\'t test the remainder itself.' },
		'return n % 2 == 0'
	),
	d(
		'facile',
		{ fr: 'Borner une valeur', en: 'Clamp a value' },
		'def clamp(x, lo, hi):',
		{ fr: 'Ramène x dans l\'intervalle [lo, hi].', en: 'Bring x back into the range [lo, hi].' },
		[
			['clamp(15, 0, 10)', '10'],
			['clamp(-3, 0, 10)', '0']
		],
		['return', 'max(', 'lo,', 'min(', 'x,', 'hi', '))'],
		['min(lo, max(x, hi))', 'abs(x)', 'x if x > lo else lo'],
		{ fr: '`min` puis `max` borne les deux côtés en une seule expression.', en: '`min` then `max` bounds both sides in a single expression.' },
		'return max(lo, min(x, hi))'
	),
	d(
		'moyen',
		{ fr: 'Comparaison chaînée', en: 'Chained comparison' },
		'def in_range(x, lo, hi):',
		{ fr: 'Renvoie True si lo <= x <= hi.', en: 'Return True if lo <= x <= hi.' },
		[
			['in_range(5, 0, 10)', 'True'],
			['in_range(10, 0, 10)', 'True']
		],
		['return', 'lo <= x <= hi'],
		['lo <= x and hi', 'x in range(lo, hi)', 'lo < x < hi + 1'],
		{ fr: 'Python chaîne les comparaisons : pas besoin de `and`, et la borne haute est incluse.', en: 'Python chains comparisons: no need for `and`, and the upper bound is included.' },
		'return lo <= x <= hi'
	),
	d(
		'moyen',
		{ fr: 'Pourcentage arrondi', en: 'Rounded percentage' },
		'def percent(part, total):',
		{ fr: 'Renvoie part/total en pourcentage, arrondi à une décimale.', en: 'Return part/total as a percentage, rounded to one decimal.' },
		[
			['percent(1, 3)', '33.3'],
			['percent(1, 2)', '50.0']
		],
		['return', 'round(', '100 * part / total,', '1', ')'],
		['round(part / total, 1)', '100 * part // total', 'int(100 * part / total)'],
		{ fr: 'On multiplie AVANT de diviser, sinon on arrondit un ratio au lieu d\'un pourcentage.', en: 'Multiply BEFORE dividing, otherwise you round a ratio instead of a percentage.' },
		'return round(100 * part / total, 1)'
	),
	d(
		'facile',
		{ fr: 'Distance entre deux nombres', en: 'Distance between two numbers' },
		'def distance(a, b):',
		{ fr: 'Renvoie l\'écart absolu entre a et b.', en: 'Return the absolute gap between a and b.' },
		[
			['distance(2, 5)', '3'],
			['distance(5, 2)', '3']
		],
		['return', 'abs(', 'a - b', ')'],
		['a - b', 'abs(a) - abs(b)', 'math.abs(a - b)'],
		{ fr: '`abs` est une fonction intégrée ; `math.abs` n\'existe pas.', en: '`abs` is a builtin; `math.abs` does not exist.' },
		'return abs(a - b)'
	)
];
