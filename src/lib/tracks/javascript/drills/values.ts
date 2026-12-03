import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Pair ou impair', en: 'Even or odd' },
		'function isEven(n) {',
		{ fr: 'Renvoie true si n est pair.', en: 'Return true if n is even.' },
		[
			['isEven(4)', 'true'],
			['isEven(7)', 'false']
		],
		['return', 'n', '%', '2', '===', '0', ';'],
		['n % 2', 'n / 2 === 0', 'n % 2 == 0;'],
		{
			fr: '`%` donne le reste : on le compare à 0, et `===` évite la coercion.',
			en: '`%` yields the remainder: compare it to 0, and `===` avoids coercion.'
		},
		'return n % 2 === 0;'
	),
	d(
		'facile',
		{ fr: 'Borner une valeur', en: 'Clamp a value' },
		'function clamp(x, lo, hi) {',
		{
			fr: 'Ramène x dans l’intervalle [lo, hi].',
			en: 'Bring x back into the range [lo, hi].'
		},
		[
			['clamp(15, 0, 10)', '10'],
			['clamp(-3, 0, 10)', '0']
		],
		['return', 'Math.min(', 'hi,', 'Math.max(', 'lo,', 'x', '));'],
		['Math.max(lo, Math.min(hi, x))', 'Math.min(x, hi)', 'x < lo ? lo : x'],
		{
			fr: 'On borne par le bas, puis par le haut : `Math.min` autour de `Math.max` couvre les deux côtés.',
			en: 'Bound from below, then from above: `Math.min` around `Math.max` covers both sides.'
		},
		'return Math.min(hi, Math.max(lo, x));'
	),
	d(
		'moyen',
		{ fr: 'Entier depuis une chaîne', en: 'Integer from a string' },
		'function toInteger(value) {',
		{
			fr: 'Lit l’entier en tête de la chaîne, en base 10, sans lever d’erreur.',
			en: 'Read the leading integer of the string, in base 10, without throwing.'
		},
		[
			['toInteger("42px")', '42'],
			['toInteger("0x10")', '0']
		],
		['return', 'Number.parseInt(', 'value,', '10', ');'],
		['parseInt(value)', 'Math.round(value)', 'Number(value)', 'Number.parseInt(value, 16)'],
		{
			fr: '`Number.parseInt` s’arrête au premier caractère non numérique ; sans la base 10, `"0x10"` serait lu en hexadécimal.',
			en: '`Number.parseInt` stops at the first non-digit; without the base 10, `"0x10"` would be read as hex.'
		},
		'return Number.parseInt(value, 10);'
	),
	d(
		'moyen',
		{ fr: 'Nombre fini', en: 'Finite number' },
		'function isFiniteNumber(value) {',
		{
			fr: 'Renvoie true seulement pour un nombre, ni NaN ni infini.',
			en: 'Return true only for a number, neither NaN nor infinite.'
		},
		[
			['isFiniteNumber(3)', 'true'],
			['isFiniteNumber(Infinity)', 'false'],
			['isFiniteNumber("3")', 'false']
		],
		['return', 'typeof', 'value', '===', "'number'", '&&', 'Number.isFinite(', 'value', ');'],
		[
			"typeof value === 'Number'",
			'value instanceof Number',
			'Number.isNaN(value)',
			'value !== Infinity'
		],
		{
			fr: '`Number.isFinite` écarte `NaN` et les infinis, et ne convertit pas les chaînes.',
			en: '`Number.isFinite` rejects `NaN` and the infinities, and does not convert strings.'
		},
		"return typeof value === 'number' && Number.isFinite(value);"
	)
];
