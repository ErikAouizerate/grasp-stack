import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `typeof typeof 1` ?', en: 'What is `typeof typeof 1`?' },
		["'string'", "'number'", "'object'", "'function'"],
		0,
		{
			fr: '`typeof` renvoie toujours une chaîne : le second `typeof` inspecte donc `"number"` et répond `"string"`.',
			en: '`typeof` always returns a string: the second `typeof` inspects `"number"` and answers `"string"`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `true + true` ?', en: 'What is `true + true`?' },
		['2', 'true', "'truetrue'", 'NaN'],
		0,
		{
			fr: 'Aucun opérande n’est une chaîne, donc `+` additionne : `true` vaut 1 et le résultat est 2.',
			en: 'No operand is a string, so `+` adds: `true` is 1 and the result is 2.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que renvoie `JSON.stringify(NaN)` ?', en: 'What does `JSON.stringify(NaN)` return?' },
		["'null'", "'NaN'", 'undefined', 'NaN'],
		0,
		{
			fr: 'JSON n’a pas de `NaN` : la valeur sort comme la chaîne `"null"`, alors que `JSON.stringify(undefined)` renvoie `undefined`.',
			en: 'JSON has no `NaN`: the value comes out as the string `"null"`, while `JSON.stringify(undefined)` returns `undefined`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `\'b\' + \'a\' + + \'a\' + \'a\'` ?', en: 'What is `\'b\' + \'a\' + + \'a\' + \'a\'`?' },
		["'baNaNa'", "'banana'", 'NaN', "'baNaN'"],
		0,
		{
			fr: 'Le troisième `+` est un plus unaire qui convertit `"a"` en `NaN` : la suite concatène `ba`, `NaN`, puis `a`.',
			en: 'The third `+` is a unary plus that turns `"a"` into `NaN`: the rest concatenates `ba`, `NaN`, then `a`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`const a = [1, 2, 3]; delete a[1];` — que vaut `a.length` ?',
			en: '`const a = [1, 2, 3]; delete a[1];` — what is `a.length`?'
		},
		['3', '2', '1', 'undefined'],
		0,
		{
			fr: '`delete` retire la propriété, pas l’élément : l’index devient un trou et `length` ne bouge pas.',
			en: '`delete` removes the property, not the element: the index becomes a hole and `length` does not move.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Une fonction écrit `return` sur une ligne, puis `1;` sur la suivante. Que renvoie-t-elle ?',
			en: 'A function writes `return` on one line, then `1;` on the next. What does it return?'
		},
		['undefined', '1', 'NaN', 'SyntaxError'],
		0,
		{
			fr: 'L’insertion automatique de point-virgule ferme la ligne juste après `return` : la valeur suivante n’est jamais renvoyée.',
			en: 'Automatic semicolon insertion closes the line right after `return`: the value on the next line is never returned.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `[] + {}` ?', en: 'What is `[] + {}`?' },
		["'[object Object]'", "'[]'", '0', 'NaN'],
		0,
		{
			fr: 'Aucun des deux n’est un nombre : `[]` devient `""` et `{}` devient `"[object Object]"`, que `+` concatène.',
			en: 'Neither is a number: `[]` becomes `""` and `{}` becomes `"[object Object]"`, which `+` concatenates.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`+new Date()` et `new Date() + 0` : que renvoie chaque expression ?',
			en: '`+new Date()` and `new Date() + 0`: what does each expression return?'
		},
		[
			{
				fr: 'un nombre de millisecondes, puis une chaîne',
				en: 'a number of milliseconds, then a string'
			},
			{
				fr: 'un nombre de millisecondes dans les deux cas',
				en: 'a number of milliseconds in both cases'
			},
			{
				fr: 'une chaîne dans les deux cas',
				en: 'a string in both cases'
			},
			{
				fr: 'une chaîne, puis un nombre',
				en: 'a string, then a number'
			}
		],
		0,
		{
			fr: 'Le plus unaire appelle `valueOf` et donne les millisecondes, alors que `+` avec un objet à gauche concatène la forme `toString`.',
			en: 'The unary plus calls `valueOf` and yields milliseconds, while `+` with an object on the left concatenates the `toString` form.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un bloc `{ var total = 1; }`, puis `total` lu après le bloc : que vaut-il ?',
			en: 'A block `{ var total = 1; }`, then `total` read after the block: what is it?'
		},
		['1', 'ReferenceError', 'undefined', 'SyntaxError'],
		0,
		{
			fr: '`var` ignore les blocs : la déclaration est hissée dans la fonction ou le module englobant, contrairement à `let` et `const`.',
			en: '`var` ignores blocks: the declaration is hoisted to the enclosing function or module, unlike `let` and `const`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `new Boolean(false) ? 1 : 0` ?',
			en: 'What is `new Boolean(false) ? 1 : 0`?'
		},
		['1', '0', 'true', 'false'],
		0,
		{
			fr: '`new Boolean(false)` est un objet, et tout objet est truthy quoi qu’il enferme : la condition passe, d’où 1.',
			en: '`new Boolean(false)` is an object, and every object is truthy whatever it wraps: the condition holds, hence 1.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`[NaN].includes(NaN)` puis `[NaN].indexOf(NaN)` : que renvoient-ils ?',
			en: '`[NaN].includes(NaN)` then `[NaN].indexOf(NaN)`: what do they return?'
		},
		[
			{
				fr: '`true`, puis `-1` : `includes` traite `NaN` comme égal à lui-même',
				en: '`true`, then `-1`: `includes` treats `NaN` as equal to itself'
			},
			{ fr: '`true` dans les deux cas', en: '`true` in both cases' },
			{ fr: '`false`, puis `-1`', en: '`false`, then `-1`' },
			{ fr: '`-1`, puis `true`', en: '`-1`, then `true`' }
		],
		0,
		{
			fr: '`includes` compare avec `SameValueZero`, qui rend `NaN` égal à lui-même, là où `indexOf` utilise `===`.',
			en: '`includes` compares with `SameValueZero`, which makes `NaN` equal to itself, whereas `indexOf` uses `===`.'
		}
	),
	q(
		'difficile',
		{ fr: 'Que vaut `[] == ![]` ?', en: 'What is `[] == ![]`?' },
		['true', 'false', 'NaN', 'TypeError'],
		0,
		{
			fr: '`![]` vaut `false`, et `[] == false` ramène `[]` à `0`, égal au `0` de `false`.',
			en: '`![]` is `false`, and `[] == false` brings `[]` down to `0`, equal to the `0` of `false`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `-2 ** 2` ?', en: 'What is `-2 ** 2`?' },
		['SyntaxError', '-4', '4', 'NaN'],
		0,
		{
			fr: 'La précédence du moins unaire sur `**` est ambiguë : l’expression est refusée, il faut écrire `(-2) ** 2` ou `-(2 ** 2)`.',
			en: 'The precedence of unary minus over `**` is ambiguous: the expression is rejected, you must write `(-2) ** 2` or `-(2 ** 2)`.'
		},
		{ mono: true }
	)
];
