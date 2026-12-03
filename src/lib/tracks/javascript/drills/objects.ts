import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Somme des valeurs', en: 'Sum of the values' },
		'function sumValues(obj) {',
		{
			fr: 'Additionne les valeurs de l’objet ; un objet vide donne 0.',
			en: 'Add up the values of the object; an empty object gives 0.'
		},
		[
			['sumValues({ a: 1, b: 2 })', '3'],
			['sumValues({})', '0']
		],
		['return', 'Object', '.values(', 'obj', ')', '.reduce((total, n) => total + n, 0);'],
		[
			'Object.values(obj).reduce((total, n) => total + n)',
			'Object.keys(obj).reduce((total, n) => total + n, 0)',
			'Object.entries(obj).reduce((total, n) => total + n, 0)'
		],
		{
			fr: '`Object.values` rend les valeurs, et `reduce` a besoin de la graine `0` pour l’objet vide.',
			en: '`Object.values` returns the values, and `reduce` needs the `0` seed for the empty object.'
		},
		'return Object.values(obj).reduce((total, n) => total + n, 0);'
	),
	d(
		'moyen',
		{ fr: 'Clés à valeur nulle', en: 'Keys with a nullish value' },
		'function nullishKeys(obj) {',
		{
			fr: 'Renvoie les clés dont la valeur est `null` ou `undefined`, dans l’ordre de l’objet.',
			en: 'Return the keys whose value is `null` or `undefined`, in the object order.'
		},
		[
			['nullishKeys({ a: 1, b: null, c: undefined })', '["b","c"]'],
			['nullishKeys({ a: 0, b: null })', '["b"]'],
			['nullishKeys({})', '[]']
		],
		[
			'return',
			'Object',
			'.entries(',
			'obj',
			')',
			'.filter(([, value]) => value == null)',
			'.map(([key]) => key',
			');'
		],
		[
			'Object.entries(obj).filter(([, value]) => !value).map(([key]) => key)',
			'Object.entries(obj).filter(([, value]) => value === null).map(([key]) => key)',
			'Object.values(obj).filter((value) => value == null)'
		],
		{
			fr: '`== null` couvre `null` et `undefined` en une seule comparaison ; `!value` emporterait aussi `0` et `""`.',
			en: '`== null` covers `null` and `undefined` in a single comparison; `!value` would also take `0` and `""`.'
		},
		'return Object.entries(obj).filter(([, value]) => value == null).map(([key]) => key);'
	),
	d(
		'moyen',
		{ fr: 'Clé propre', en: 'Own key' },
		'function hasOwnKey(obj, key) {',
		{
			fr: 'Renvoie true seulement si `key` appartient à `obj` lui-même, jamais à son prototype.',
			en: 'Return true only when `key` belongs to `obj` itself, never to its prototype.'
		},
		[
			["hasOwnKey({ a: 1 }, 'a')", 'true'],
			["hasOwnKey({}, 'toString')", 'false'],
			["hasOwnKey({ a: undefined }, 'a')", 'true']
		],
		['return', 'Object', '.hasOwn(', 'obj,', 'key', ');'],
		['key in obj', 'obj[key] !== undefined', 'obj[key] != null'],
		{
			fr: '`in` remonte la chaîne de prototypes, et comparer la valeur à `undefined` rate une clé posée sur `undefined`.',
			en: '`in` walks the prototype chain, and comparing the value to `undefined` misses a key set to `undefined`.'
		},
		'return Object.hasOwn(obj, key);'
	),
	d(
		'difficile',
		{ fr: 'Inverser clés et valeurs', en: 'Swap keys and values' },
		'function invert(obj) {',
		{
			fr: 'Renvoie un objet dont les clés sont les valeurs de `obj` ; une collision garde la dernière.',
			en: 'Return an object whose keys are the values of `obj`; a collision keeps the last one.'
		},
		[
			['invert({ a: 1, b: 2 })', '{"1":"a","2":"b"}'],
			['invert({ a: 1, b: 1 })', '{"1":"b"}'],
			['invert({})', '{}']
		],
		[
			'return',
			'Object',
			'.fromEntries(',
			'Object',
			'.entries(',
			'obj',
			')',
			'.map(([key, value]) => [value, key])',
			');'
		],
		[
			'Object.fromEntries(Object.entries(obj).map(([key, value]) => [key, value]))',
			'Object.entries(obj).map(([key, value]) => [value, key])',
			'Object.fromEntries(Object.values(obj))',
			'Object.assign(Object.create(null), obj)'
		],
		{
			fr: 'La paire doit être échangée avant `fromEntries` : `entries` puis `map` donnent les paires, `fromEntries` en refait un objet.',
			en: 'The pair must be swapped before `fromEntries`: `entries` then `map` produce pairs, `fromEntries` turns them back into an object.'
		},
		'return Object.fromEntries(Object.entries(obj).map(([key, value]) => [value, key]));'
	)
];
