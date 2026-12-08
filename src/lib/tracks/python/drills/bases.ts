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
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Partage qui descend', en: 'Split that floors' },
		signature: 'def split(total, parts):',
		prompt: {
			fr: 'Renvoie le quotient et le reste entiers du partage de total en parts.',
			en: 'Return the integer quotient and remainder of splitting total into parts.'
		},
		examples: [
			['split(7, 2)', '(3, 1)'],
			['split(-7, 2)', '(-4, 1)']
		],
		solution: 'return divmod(total, parts)',
		hints: [
			{
				fr: "Sur un total négatif, la division entière descend vers moins l'infini : ce n'est pas une troncature.",
				en: 'On a negative total, integer division floors towards minus infinity: it does not truncate.'
			},
			{
				fr: 'Une fonction intégrée rend les deux valeurs en un appel : `divmod`.',
				en: 'One builtin returns both values in a single call: `divmod`.'
			}
		],
		why: {
			fr: '`//` et `%` arrondissent vers le bas, jamais vers zéro : `divmod` rend le couple cohérent, reste positif ici.',
			en: '`//` and `%` floor, never truncate: `divmod` returns the coherent pair, with a non-negative remainder here.'
		}
	}),
	d({
		level: 'facile',
		tags: ['new'],
		title: { fr: 'Nom de repli', en: 'Fallback name' },
		signature: 'def label(name):',
		prompt: {
			fr: 'Renvoie name, ou "anonyme" quand il est vide.',
			en: 'Return name, or "anonyme" when it is empty.'
		},
		examples: [
			['label("")', "'anonyme'"],
			['label("ada")', "'ada'"]
		],
		solution: 'return name or "anonyme"',
		hints: [
			{
				fr: 'La chaîne vide est déjà fausse pour Python : aucun test à écrire.',
				en: 'The empty string is already false in Python: no test to write.'
			},
			{
				fr: "L'opérateur `or` rend son second opérande quand le premier est faux.",
				en: 'The `or` operator returns its second operand when the first is false.'
			}
		],
		why: {
			fr: "`or` ne rend pas un booléen mais l'opérande qui décide : la chaîne vide perd, une chaîne pleine gagne.",
			en: '`or` does not return a boolean but the deciding operand: the empty string loses, a non-empty one wins.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Arrondi au pair', en: 'Round half to even' },
		signature: 'def nearest(x):',
		prompt: {
			fr: "Renvoie l'entier le plus proche de x.",
			en: 'Return the closest integer to x.'
		},
		examples: [
			['nearest(2.5)', '2'],
			['nearest(-2.5)', '-2']
		],
		solution: 'return round(x)',
		hints: [
			{
				fr: "À exactement une demi-unité, ce n'est pas la règle « au-dessus » qui tranche : regarde le pair.",
				en: 'At exactly half a unit, the "round up" rule is not what decides: look at the even side.'
			},
			{
				fr: '`round` sans second argument arrondit à l’entier, avec sa propre règle.',
				en: '`round` with no second argument rounds to the integer, with its own rule.'
			}
		],
		why: {
			fr: '`round` arrondit à la moitié paire : `2.5` donne `2`, `3.5` donne `4`.',
			en: '`round` rounds half to even: `2.5` gives `2`, `3.5` gives `4`.'
		}
	}),
	d({
		level: 'facile',
		tags: ['new'],
		title: { fr: 'Compter les vrais', en: 'Count the true ones' },
		signature: 'def count_true(flags):',
		prompt: {
			fr: 'Renvoie le nombre de drapeaux vrais.',
			en: 'Return how many flags are true.'
		},
		examples: [
			['count_true([True, False, True])', '2'],
			['count_true([])', '0']
		],
		solution: 'return sum(flags)',
		hints: [
			{
				fr: 'Un booléen est déjà un nombre : il n’y a rien à filtrer.',
				en: 'A boolean is already a number: there is nothing to filter.'
			},
			{
				fr: '`sum` additionne une séquence de booléens comme des entiers.',
				en: '`sum` adds a sequence of booleans like integers.'
			}
		],
		why: {
			fr: '`True` vaut `1` et `False` `0` : `sum` compte directement, sans `len` ni compréhension.',
			en: '`True` is `1` and `False` is `0`: `sum` counts directly, with no `len` or comprehension.'
		}
	}),
	d({
		level: 'moyen',
		tags: ['new'],
		title: { fr: 'Chaîne qui n’est pas un booléen', en: 'A string is not a boolean' },
		signature: 'def is_on(raw):',
		prompt: {
			fr: 'Renvoie True quand raw vaut "on", "oui", "true" ou "1", sans tenir compte de la casse ni des espaces.',
			en: 'Return True when raw is "on", "oui", "true" or "1", ignoring case and spaces.'
		},
		examples: [
			['is_on(" OUI ")', 'True'],
			['is_on("0")', 'False']
		],
		solution: 'return raw.strip().lower() in {"on", "oui", "true", "1"}',
		hints: [
			{
				fr: 'Toute chaîne non vide est vraie, même `"0"` : la comparaison doit porter sur le contenu.',
				en: 'Every non-empty string is truthy, even `"0"`: the comparison has to look at the content.'
			},
			{
				fr: 'Normalise d’abord avec `strip` et `lower`, puis teste l’appartenance à un ensemble de valeurs acceptées.',
				en: 'Normalise first with `strip` and `lower`, then test membership in a set of accepted values.'
			}
		],
		why: {
			fr: '`bool("0")` vaut `True` : une chaîne se compare à ses valeurs acceptées, elle ne se convertit pas en booléen.',
			en: '`bool("0")` is `True`: a string is compared against its accepted values, not converted to a boolean.'
		}
	})
];
