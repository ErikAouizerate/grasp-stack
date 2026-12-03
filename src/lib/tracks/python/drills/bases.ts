import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Pair ou impair', en: 'Even or odd' },
		signature: 'def is_even(n):',
		prompt: { fr: 'Renvoie True si n est pair.', en: 'Return True if n is even.' },
		examples: [
			['is_even(4)', 'True'],
			['is_even(7)', 'False']
		],
		solution: 'return n % 2 == 0',
		hints: [
			{
				fr: "Le corps tient en une comparaison : le nombre n'est pas la réponse, le booléen l'est.",
				en: 'The body is one comparison: the number is not the answer, the boolean is.'
			},
			{
				fr: "L'opérateur `%` te donne le reste de la division par `2`.",
				en: 'The `%` operator gives you the remainder of the division by `2`.'
			}
		],
		why: {
			fr: '`%` donne le reste : on le compare à 0, on ne teste pas le reste lui-même.',
			en: "`%` yields the remainder: compare it to 0, don't test the remainder itself."
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Borner une valeur', en: 'Clamp a value' },
		signature: 'def clamp(x, lo, hi):',
		prompt: {
			fr: "Ramène x dans l'intervalle [lo, hi].",
			en: 'Bring x back into the range [lo, hi].'
		},
		examples: [
			['clamp(15, 0, 10)', '10'],
			['clamp(-3, 0, 10)', '0']
		],
		solution: 'return max(lo, min(x, hi))',
		hints: [
			{
				fr: 'Deux bornes à faire respecter et une seule valeur en sortie : ramène le haut, puis le bas.',
				en: 'Two bounds to respect and one value out: bring the top down first, then the bottom up.'
			},
			{
				fr: 'Deux fonctions natives imbriquées suffisent, sans `if` : `min` et `max`.',
				en: 'Two nested builtins do it without an `if`: `min` and `max`.'
			}
		],
		why: {
			fr: '`min` puis `max` borne les deux côtés en une seule expression.',
			en: '`min` then `max` bounds both sides in a single expression.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Comparaison chaînée', en: 'Chained comparison' },
		signature: 'def in_range(x, lo, hi):',
		prompt: { fr: 'Renvoie True si lo <= x <= hi.', en: 'Return True if lo <= x <= hi.' },
		examples: [
			['in_range(5, 0, 10)', 'True'],
			['in_range(10, 0, 10)', 'True']
		],
		solution: 'return lo <= x <= hi',
		hints: [
			{
				fr: 'Les bornes elles-mêmes doivent passer : `in_range(10, 0, 10)` doit rendre `True`.',
				en: 'The bounds themselves must pass: `in_range(10, 0, 10)` must return `True`.'
			},
			{
				fr: 'Une comparaison chaînée sur `x`, entre `lo` et `hi`, en une expression.',
				en: 'A chained comparison on `x`, between `lo` and `hi`, as one expression.'
			}
		],
		why: {
			fr: 'Python chaîne les comparaisons : pas besoin de `and`, et la borne haute est incluse.',
			en: 'Python chains comparisons: no need for `and`, and the upper bound is included.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Pourcentage arrondi', en: 'Rounded percentage' },
		signature: 'def percent(part, total):',
		prompt: {
			fr: 'Renvoie part/total en pourcentage, arrondi à une décimale.',
			en: 'Return part/total as a percentage, rounded to one decimal.'
		},
		examples: [
			['percent(1, 3)', '33.3'],
			['percent(1, 2)', '50.0']
		],
		solution: 'return round(100 * part / total, 1)',
		hints: [
			{
				fr: "Le résultat est un pourcentage, pas un ratio : l'échelle se pose avant l'arrondi.",
				en: 'The result is a percentage, not a ratio: the scale is set before rounding.'
			},
			{
				fr: '`round` prend un second argument pour le nombre de décimales voulu.',
				en: '`round` takes a second argument for the number of decimals you want.'
			}
		],
		why: {
			fr: "On multiplie AVANT de diviser, sinon on arrondit un ratio au lieu d'un pourcentage.",
			en: 'Multiply BEFORE dividing, otherwise you round a ratio instead of a percentage.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Distance entre deux nombres', en: 'Distance between two numbers' },
		signature: 'def distance(a, b):',
		prompt: {
			fr: "Renvoie l'écart absolu entre a et b.",
			en: 'Return the absolute gap between a and b.'
		},
		examples: [
			['distance(2, 5)', '3'],
			['distance(5, 2)', '3']
		],
		solution: 'return abs(a - b)',
		hints: [
			{
				fr: "L'ordre des deux arguments ne change rien : l'écart est toujours positif.",
				en: 'The order of the two arguments changes nothing: the gap is always positive.'
			},
			{
				fr: "Une fonction intégrée, `abs`, s'applique sans importer `math`.",
				en: 'A single builtin, `abs`, applies with no `math` import.'
			}
		],
		why: {
			fr: "`abs` est une fonction intégrée ; `math.abs` n'existe pas.",
			en: '`abs` is a builtin; `math.abs` does not exist.'
		}
	})
];
