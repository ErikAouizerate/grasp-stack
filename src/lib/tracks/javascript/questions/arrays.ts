import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `[3, 10, 2].sort()` ?', en: 'What is `[3, 10, 2].sort()`?' },
		['[10, 2, 3]', '[2, 3, 10]', '[3, 10, 2]', 'TypeError'],
		0,
		{
			fr: 'Sans comparateur, `sort` compare les éléments en chaînes : `"10"` passe avant `"2"`.',
			en: 'Without a comparator, `sort` compares items as strings: `"10"` sorts before `"2"`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Après `const a = [1, 2, 3]; a.slice(1);`, que vaut `a` ?',
			en: 'After `const a = [1, 2, 3]; a.slice(1);`, what is `a`?'
		},
		['[1, 2, 3]', '[2, 3]', '[1]', '[3]'],
		0,
		{
			fr: '`slice` renvoie une copie et laisse le tableau intact ; `splice` est celui qui modifie.',
			en: '`slice` returns a copy and leaves the array untouched; `splice` is the one that edits.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `[1, 2, 3].find((x) => x > 9)` ?', en: 'What is `[1, 2, 3].find((x) => x > 9)`?' },
		['undefined', '[]', 'null', '-1'],
		0,
		{
			fr: '`find` renvoie un élément, donc `undefined` quand rien ne passe ; `filter` renverrait `[]`.',
			en: '`find` returns an item, so `undefined` when nothing matches; `filter` would return `[]`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Après `const a = [1, 2, 3]; a.length = 1;`, que vaut `a` ?',
			en: 'After `const a = [1, 2, 3]; a.length = 1;`, what is `a`?'
		},
		['[1]', '[1, 2, 3]', 'TypeError', '[1, undefined, undefined]'],
		0,
		{
			fr: '`length` est inscriptible : l’abaisser tronque le tableau sur place, sans erreur.',
			en: '`length` is writable: lowering it truncates the array in place, without an error.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `new Array(3).map(() => 1)[0]` ?', en: 'What is `new Array(3).map(() => 1)[0]`?' },
		['undefined', '1', 'null', 'TypeError'],
		0,
		{
			fr: '`new Array(3)` crée trois cases vides, et `map` saute les cases vides : rien n’est rempli.',
			en: '`new Array(3)` creates three empty slots, and `map` skips empty slots: nothing gets filled.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `[NaN].indexOf(NaN)` ?', en: 'What is `[NaN].indexOf(NaN)`?' },
		['-1', '0', 'NaN', 'TypeError'],
		0,
		{
			fr: '`indexOf` compare par `===` et NaN n’est égal à rien : `includes`, lui, le trouve.',
			en: '`indexOf` compares with `===` and NaN equals nothing: `includes`, on the other hand, finds it.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que renvoie `[1, 2, 3, 4].splice(1, 2)` ?',
			en: 'What does `[1, 2, 3, 4].splice(1, 2)` return?'
		},
		['[2, 3]', '[1, 4]', '[3, 4]', '[1, 2]'],
		0,
		{
			fr: '`splice` renvoie les éléments retirés, et l’appel laisse `[1, 4]` derrière lui.',
			en: '`splice` returns the removed items, and the call leaves `[1, 4]` behind.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Après `const a = [1, 2, 3]; delete a[0];`, que vaut `a.length` ?',
			en: 'After `const a = [1, 2, 3]; delete a[0];`, what is `a.length`?'
		},
		['3', '2', '0', 'undefined'],
		0,
		{
			fr: '`delete` vide la case et laisse un trou : la longueur ne bouge pas.',
			en: '`delete` empties the slot and leaves a hole: the length does not move.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `[1, [2, [3]]].flat()` ?', en: 'What is `[1, [2, [3]]].flat()`?' },
		['[1, 2, [3]]', '[1, 2, 3]', '[1, [2, [3]]]', '[[1], [2], [3]]'],
		0,
		{
			fr: '`flat()` aplatit un seul niveau : `flat(Infinity)` est nécessaire pour tout écraser.',
			en: '`flat()` flattens one level only: `flat(Infinity)` is needed to crush everything.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `[1, [2]].concat([3, [4]])` ?', en: 'What is `[1, [2]].concat([3, [4]])`?' },
		['[1, [2], 3, [4]]', '[1, 2, 3, 4]', '[1, [2], 3, 4]', '[[1], [2], [3], [4]]'],
		0,
		{
			fr: '`concat` colle les tableaux sans descendre dans les sous-tableaux : il n’aplatit pas.',
			en: '`concat` glues arrays together without descending into nested ones: it does not flatten.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Après `const a = [1, 2, 3];`, que vaut `a.reverse() === a` ?',
			en: 'After `const a = [1, 2, 3];`, what is `a.reverse() === a`?'
		},
		['true', 'false', 'TypeError', 'undefined'],
		0,
		{
			fr: '`reverse` modifie le tableau et renvoie ce même tableau : deux appels, une seule référence.',
			en: '`reverse` edits the array and returns that same array: two calls, one single reference.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: 'Que vaut `[].reduce((total, x) => total + x)` ?', en: 'What is `[].reduce((total, x) => total + x)`?' },
		['TypeError', 'undefined', '0', 'NaN'],
		0,
		{
			fr: 'Sans valeur initiale, le premier élément sert d’accumulateur : un tableau vide lève.',
			en: 'With no initial value the first item seeds the accumulator: an empty array throws.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Après `const a = new Array(3).fill({}); a[0].x = 1;`, que vaut `a[1].x` ?',
			en: 'After `const a = new Array(3).fill({}); a[0].x = 1;`, what is `a[1].x`?'
		},
		['1', 'undefined', '0', 'TypeError'],
		0,
		{
			fr: '`fill` place la même référence dans chaque case : une seule copie, trois alias.',
			en: '`fill` puts the same reference in every slot: one copy, three aliases.'
		},
		{ mono: true }
	)
];
