import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Pair ou impair', en: 'Even or odd' },
		signature: 'function isEven(n) {',
		prompt: { fr: 'Renvoie true si n est pair.', en: 'Return true if n is even.' },
		examples: [
			['isEven(4)', 'true'],
			['isEven(7)', 'false']
		],
		solution: 'return n % 2 === 0;',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`%` donne le reste : on le compare à 0, et `===` évite la coercion.',
			en: '`%` yields the remainder: compare it to 0, and `===` avoids coercion.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Borner une valeur', en: 'Clamp a value' },
		signature: 'function clamp(x, lo, hi) {',
		prompt: {
			fr: 'Ramène x dans l’intervalle [lo, hi].',
			en: 'Bring x back into the range [lo, hi].'
		},
		examples: [
			['clamp(15, 0, 10)', '10'],
			['clamp(-3, 0, 10)', '0']
		],
		solution: 'return Math.min(hi, Math.max(lo, x));',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: 'On borne par le bas, puis par le haut : `Math.min` autour de `Math.max` couvre les deux côtés.',
			en: 'Bound from below, then from above: `Math.min` around `Math.max` covers both sides.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Entier depuis une chaîne', en: 'Integer from a string' },
		signature: 'function toInteger(value) {',
		prompt: {
			fr: 'Lit l’entier en tête de la chaîne, en base 10, sans lever d’erreur.',
			en: 'Read the leading integer of the string, in base 10, without throwing.'
		},
		examples: [
			['toInteger("42px")', '42'],
			['toInteger("0x10")', '0']
		],
		solution: 'return Number.parseInt(value, 10);',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`Number.parseInt` s’arrête au premier caractère non numérique ; sans la base 10, `"0x10"` serait lu en hexadécimal.',
			en: '`Number.parseInt` stops at the first non-digit; without the base 10, `"0x10"` would be read as hex.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Nombre fini', en: 'Finite number' },
		signature: 'function isFiniteNumber(value) {',
		prompt: {
			fr: 'Renvoie true seulement pour un nombre, ni NaN ni infini.',
			en: 'Return true only for a number, neither NaN nor infinite.'
		},
		examples: [
			['isFiniteNumber(3)', 'true'],
			['isFiniteNumber(Infinity)', 'false'],
			['isFiniteNumber("3")', 'false']
		],
		solution: "return typeof value === 'number' && Number.isFinite(value);",
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`Number.isFinite` écarte `NaN` et les infinis, et ne convertit pas les chaînes.',
			en: '`Number.isFinite` rejects `NaN` and the infinities, and does not convert strings.'
		}
	})
];
