import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Somme des arguments', en: 'Sum of the arguments' },
		'function sum(...numbers) {',
		{
			fr: 'Additionne tous les arguments reçus ; sans argument, la somme vaut 0.',
			en: 'Add up every argument received; with no argument, the sum is 0.'
		},
		[
			['sum(1, 2, 3)', '6'],
			['sum()', '0']
		],
		['return', 'numbers', '.reduce((total, n) => total + n, 0);'],
		[
			'arguments.reduce((total, n) => total + n, 0)',
			'numbers.reduce((total, n) => total + n)',
			'[...numbers].length'
		],
		{
			fr: 'Le paramètre `rest` est un vrai tableau, donc `reduce` s’applique ; `0` est la graine qui sauve l’appel vide.',
			en: 'The `rest` parameter is a real array, so `reduce` applies; `0` is the seed that saves the empty call.'
		},
		'return numbers.reduce((total, n) => total + n, 0);'
	),
	d(
		'moyen',
		{ fr: 'Valeur de repli', en: 'Fallback value' },
		'function withDefault(value, fallback = 0) {',
		{
			fr: 'Renvoie `fallback` quand `value` est `null` ou `undefined` ; `0` et `""` restent des valeurs.',
			en: 'Return `fallback` when `value` is `null` or `undefined`; `0` and `""` stay values.'
		},
		[
			['withDefault(null, 5)', '5'],
			['withDefault(undefined, 5)', '5'],
			['withDefault(0, 5)', '0']
		],
		['return', 'value', '??', 'fallback', ';'],
		[
			'value || fallback',
			'value === null ? fallback : value',
			'value ?? 0',
			'fallback ?? value'
		],
		{
			fr: '`??` ne bascule que sur `null` et `undefined`, là où `||` bascule aussi sur `0`, `""` et `false`.',
			en: '`??` falls back only on `null` and `undefined`, whereas `||` also falls back on `0`, `""` and `false`.'
		},
		'return value ?? fallback;'
	),
	d(
		'moyen',
		{ fr: 'Une fonction par valeur', en: 'One function per value' },
		'function makeAdders(values) {',
		{
			fr: 'Renvoie une fonction par valeur, qui ajoute cette valeur à son argument.',
			en: 'Return one function per value, adding that value to its argument.'
		},
		[
			['makeAdders([1, 2]).map((add) => add(10))', '[11,12]'],
			['makeAdders([]).length', '0']
		],
		['return', 'values', '.map((value) => (n) => n + value', ');'],
		[
			'values.map((value) => n + value)',
			'values.map(() => (n) => n + values[0])',
			'values.map((value) => n + value, 0)',
			'values.length'
		],
		{
			fr: 'Chaque tour de `map` crée sa propre liaison `value` : la fléchée interne capte cette valeur-là, pas la dernière.',
			en: 'Each `map` pass creates its own `value` binding: the inner arrow captures that value, not the last one.'
		},
		'return values.map((value) => (n) => n + value);'
	),
	d(
		'difficile',
		{ fr: 'Composer de droite à gauche', en: 'Compose right to left' },
		'function compose(...fns) {',
		{
			fr: 'Renvoie une fonction qui applique `fns` de droite à gauche à sa valeur ; sans fonction, elle rend la valeur.',
			en: 'Return a function applying `fns` right to left to its value; with no function, it returns the value.'
		},
		[
			['compose((n) => n + 1, (n) => n * 2)(3)', '7'],
			['compose()(3)', '3']
		],
		['return', 'value', '=>', 'fns', '.reduceRight((total, fn) => fn(total), value', ');'],
		[
			'fns.reduce((total, fn) => fn(total), value)',
			'fns.reduceRight((total, fn) => fn(total))',
			'fns.map((fn) => fn(total))'
		],
		{
			fr: '`compose` part de la dernière fonction : `reduceRight` descend la liste, et `value` sert de graine au cas vide.',
			en: '`compose` starts from the last function: `reduceRight` walks the list down, and `value` seeds the empty case.'
		},
		'return value => fns.reduceRight((total, fn) => fn(total), value);'
	)
];
