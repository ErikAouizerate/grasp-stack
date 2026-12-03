import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `0.1 + 0.2 === 0.3` ?', en: 'What is `0.1 + 0.2 === 0.3`?' },
		['false', 'true', 'NaN', 'SyntaxError'],
		0,
		{
			fr: 'Les flottants binaires ne représentent pas exactement 0.1 : la somme vaut 0.30000000000000004.',
			en: 'Binary floats cannot represent 0.1 exactly: the sum is 0.30000000000000004.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `"5" == 5` ?', en: 'What is `"5" == 5`?' },
		['true', 'false', 'TypeError', 'NaN'],
		0,
		{
			fr: '`==` convertit la chaîne en nombre quand l’autre opérande est un nombre, puis compare.',
			en: '`==` converts the string to a number when the other operand is a number, then compares.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `"5" === 5` ?', en: 'What is `"5" === 5`?' },
		['false', 'true', 'TypeError', '"5"'],
		0,
		{
			fr: '`===` compare le type en premier : une chaîne et un nombre ne sont jamais égaux.',
			en: '`===` compares the type first: a string and a number are never equal.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `typeof NaN` ?', en: 'What is `typeof NaN`?' },
		["'number'", "'NaN'", "'undefined'", "'object'"],
		0,
		{
			fr: 'NaN est une valeur du type `number` : la détecter demande `Number.isNaN`.',
			en: 'NaN is a value of type `number`: detecting it takes `Number.isNaN`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `!!"0"` ?', en: 'What is `!!"0"`?' },
		['true', 'false', 'NaN', 'TypeError'],
		0,
		{
			fr: 'Toute chaîne non vide est truthy, `"0"` comprise : seules `""` et `0` sont fausses.',
			en: 'Any non-empty string is truthy, `"0"` included: only `""` and `0` are falsy.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `typeof null` ?', en: 'What is `typeof null`?' },
		["'object'", "'null'", "'undefined'", "'function'"],
		0,
		{
			fr: 'Erreur historique de 1995, gardée pour la compatibilité : `typeof null` vaut `"object"`.',
			en: 'A historical 1995 bug kept for compatibility: `typeof null` is `"object"`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `null == undefined` ?', en: 'What is `null == undefined`?' },
		['true', 'false', 'TypeError', 'null'],
		0,
		{
			fr: '`==` traite `null` et `undefined` comme équivalents ; `===` les distingue.',
			en: '`==` treats `null` and `undefined` as equal; `===` keeps them apart.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `Number("")` ?', en: 'What is `Number("")`?' },
		['0', 'NaN', 'undefined', 'SyntaxError'],
		0,
		{
			fr: 'La chaîne vide se convertit en zéro, alors que `Number(" ")` vaut aussi 0 : seule `Number("a")` donne NaN.',
			en: 'The empty string converts to zero, and `Number(" ")` is 0 too: only `Number("a")` gives NaN.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `parseInt("12px")` ?', en: 'What is `parseInt("12px")`?' },
		['12', 'NaN', '0', 'SyntaxError'],
		0,
		{
			fr: '`parseInt` lit un préfixe numérique et s’arrête au premier caractère invalide, sans erreur.',
			en: '`parseInt` reads a numeric prefix and stops at the first invalid character, without an error.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `"11" + 1` ?', en: 'What is `"11" + 1`?' },
		["'111'", '12', "'12'", 'NaN'],
		0,
		{
			fr: 'Un opérande chaîne rend `+` concaténant : `"11"` et `1` sont collés.',
			en: 'One string operand makes `+` concatenate: `"11"` and `1` are glued together.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `"11" - 1` ?', en: 'What is `"11" - 1`?' },
		['10', "'10'", "'111'", 'NaN'],
		0,
		{
			fr: '`-` n’existe que pour les nombres : la chaîne est convertie avant le calcul.',
			en: '`-` only exists for numbers: the string is converted before the subtraction.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `Number.isNaN("abc")` ?', en: 'What is `Number.isNaN("abc")`?' },
		['false', 'true', 'TypeError', 'NaN'],
		0,
		{
			fr: '`Number.isNaN` ne convertit pas : `isNaN("abc")` vaut `true`, `Number.isNaN("abc")` non.',
			en: '`Number.isNaN` does not convert: `isNaN("abc")` is `true`, `Number.isNaN("abc")` is not.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `[] == false` ?', en: 'What is `[] == false`?' },
		['true', 'false', 'TypeError', 'NaN'],
		0,
		{
			fr: 'Les deux côtés deviennent des primitives : `[]` → `""` → `0`, et `false` → `0`.',
			en: 'Both sides turn into primitives: `[]` → `""` → `0`, and `false` → `0`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `Object.is(NaN, NaN)` ?', en: 'What is `Object.is(NaN, NaN)`?' },
		['true', 'false', 'TypeError', 'undefined'],
		0,
		{
			fr: 'NaN est le seul cas où `Object.is` diffère de `===` : il compare aussi les NaN.',
			en: 'NaN is the one case where `Object.is` differs from `===`: it compares NaN as equal.'
		},
		{ mono: true }
	)
];
