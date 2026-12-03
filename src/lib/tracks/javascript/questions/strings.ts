import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `"👍".length` ?', en: 'What is `"👍".length`?' },
		['2', '1', '4', 'undefined'],
		0,
		{
			fr: '`length` compte les unités UTF-16, pas les caractères : cet emoji en occupe deux.',
			en: '`length` counts UTF-16 code units, not characters: this emoji takes two of them.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `"abc"[-1]` ?', en: 'What is `"abc"[-1]`?' },
		['undefined', "'c'", "''", 'TypeError'],
		0,
		{
			fr: 'Les crochets ne lisent qu’une clé existante : pour le dernier caractère, il faut `at(-1)`.',
			en: 'Brackets only read an existing key: for the last character you need `at(-1)`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `"a-b-c".replace("-", "+")` ?', en: 'What is `"a-b-c".replace("-", "+")`?' },
		["'a+b-c'", "'a+b+c'", "'a-b+c'", "'a-b-c'"],
		0,
		{
			fr: '`replace` avec une chaîne ne touche que la première occurrence ; `replaceAll` les traite toutes.',
			en: '`replace` with a string only touches the first occurrence; `replaceAll` handles every one.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Après `let s = "abc"; s.toUpperCase();`, que vaut `s` ?',
			en: 'After `let s = "abc"; s.toUpperCase();`, what is `s`?'
		},
		["'abc'", "'ABC'", 'undefined', 'TypeError'],
		0,
		{
			fr: 'Une chaîne est immuable : la méthode renvoie une nouvelle chaîne, qu’il faut affecter.',
			en: 'A string is immutable: the method returns a new string, which has to be assigned.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `"abc".padStart(3, "-")` ?', en: 'What is `"abc".padStart(3, "-")`?' },
		["'abc'", "'--abc'", "'-abc'", "'abc-'"],
		0,
		{
			fr: '`padStart` ne complète que sous la longueur cible, et ne tronque jamais.',
			en: '`padStart` only pads below the target length, and never truncates.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `String(1e21)` ?', en: 'What is `String(1e21)`?' },
		["'1e+21'", "'1000000000000000000000'", '1e21', "'1e21'"],
		0,
		{
			fr: 'À partir de 1e21, `String` bascule en notation exponentielle : `"1e+21"`, pas les 22 chiffres.',
			en: 'From 1e21 up, `String` switches to exponent notation: `"1e+21"`, not 22 digits.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `(1.005).toFixed(2)` ?', en: 'What is `(1.005).toFixed(2)`?' },
		["'1.00'", "'1.01'", '1.01', "'1.005'"],
		0,
		{
			fr: '`toFixed` renvoie une chaîne et arrondit le flottant binaire réel, un cheveu sous 1.005.',
			en: '`toFixed` returns a string and rounds the actual binary float, a hair below 1.005.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `"a" < "B"` ?', en: 'What is `"a" < "B"`?' },
		['false', 'true', 'TypeError', 'NaN'],
		0,
		{
			fr: 'Deux chaînes se comparent unité par unité : `"B"` (66) passe avant `"a"` (97).',
			en: 'Two strings compare unit by unit: `"B"` (66) sorts before `"a"` (97).'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `String([1, 2])` ?', en: 'What is `String([1, 2])`?' },
		["'1,2'", "'[1,2]'", "'[object Array]'", 'TypeError'],
		0,
		{
			fr: 'Un tableau se convertit par `join(",")`, et un gabarit fait la même conversion : la virgule s’invite.',
			en: 'An array converts through `join(",")`, and a template makes the same conversion: the comma comes along.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `"abc".localeCompare("abd")` ?', en: 'What is `"abc".localeCompare("abd")`?' },
		['-1', 'false', 'true', '1'],
		0,
		{
			fr: '`localeCompare` renvoie un nombre négatif, nul ou positif : il se compare à 0, pas à `true`.',
			en: '`localeCompare` returns a negative, zero or positive number: compare it to 0, not to `true`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `JSON.stringify(undefined)` ?', en: 'What is `JSON.stringify(undefined)`?' },
		['undefined', "'undefined'", "'null'", 'TypeError'],
		0,
		{
			fr: '`JSON.stringify` renvoie `undefined` lui-même, pas la chaîne `"undefined"`.',
			en: '`JSON.stringify` returns `undefined` itself, not the string `"undefined"`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `"xundefinedy".includes(undefined)` ?',
			en: 'What is `"xundefinedy".includes(undefined)`?'
		},
		['true', 'false', 'TypeError', 'undefined'],
		0,
		{
			fr: 'L’argument est converti en chaîne : `includes(undefined)` cherche le texte `"undefined"` au lieu de lever.',
			en: 'The argument is converted to a string: `includes(undefined)` looks for the text `"undefined"` instead of throwing.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `"" + Symbol("id")` ?', en: 'What is `"" + Symbol("id")`?' },
		['TypeError', "'Symbol(id)'", "'id'", "'[object Symbol]'"],
		0,
		{
			fr: 'Un symbole refuse la conversion implicite : `String(sym)` marche, `"" + sym` lève.',
			en: 'A symbol refuses implicit conversion: `String(sym)` works, `"" + sym` throws.'
		},
		{ mono: true }
	)
];
