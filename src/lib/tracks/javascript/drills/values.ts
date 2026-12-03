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
			{
				fr: 'Pair veut dire divisible par deux : le dernier chiffre de `n` ne dit rien.',
				en: 'Even means divisible by two: the last digit of `n` says nothing.'
			},
			{
				fr: '`%` rend le reste de la division entière, à comparer à zéro.',
				en: '`%` returns the remainder of the integer division, to compare with zero.'
			}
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
			{
				fr: 'Une valeur peut dépasser en haut comme en bas : les deux côtés doivent être bornés.',
				en: 'A value can overflow high or low: both sides must be bounded.'
			},
			{
				fr: 'Deux fonctions natives suffisent, imbriquées l’une dans l’autre : `Math.min` et `Math.max`.',
				en: 'Two builtins nested in each other are enough: `Math.min` and `Math.max`.'
			}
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
			{
				fr: 'Une chaîne peut commencer par des chiffres puis continuer en texte : seule la tête numérique compte.',
				en: 'A string may start with digits and go on with text: only the numeric head counts.'
			},
			{
				fr: 'La lecture s’arrête proprement avec `Number.parseInt`, à condition de lui donner la base `10`.',
				en: 'Use `Number.parseInt` and give it the base `10` explicitly.'
			}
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
			{
				fr: 'Trois refus à couvrir : `NaN`, les infinis, et une chaîne qui ressemble à un nombre.',
				en: 'Three refusals to cover: `NaN`, the infinities, and a string that looks like a number.'
			},
			{
				fr: '`Number.isFinite`, et non le global `isFinite` qui convertit son argument.',
				en: '`Number.isFinite`, not the global `isFinite`, which converts its argument.'
			}
		],
		why: {
			fr: '`Number.isFinite` écarte `NaN` et les infinis, et ne convertit pas les chaînes.',
			en: '`Number.isFinite` rejects `NaN` and the infinities, and does not convert strings.'
		}
	})
];
