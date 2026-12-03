import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Somme des valeurs', en: 'Sum of the values' },
		signature: 'function sumValues(obj) {',
		prompt: {
			fr: 'Additionne les valeurs de l’objet ; un objet vide donne 0.',
			en: 'Add up the values of the object; an empty object gives 0.'
		},
		examples: [
			['sumValues({ a: 1, b: 2 })', '3'],
			['sumValues({})', '0']
		],
		solution: 'return Object.values(obj).reduce((total, n) => total + n, 0);',
		hints: [
			{
				fr: 'Un objet sans clé doit rendre `0`, et une somme sans valeur de départ ne le fait pas.',
				en: 'An object with no key must yield `0`, and a sum with no starting value does not.'
			},
			{
				fr: '`Object.values` sort les valeurs, puis `reduce` les plie en une seule somme.',
				en: '`Object.values` hands over the values, then `reduce` folds them into one sum.'
			}
		],
		why: {
			fr: '`Object.values` rend les valeurs, et `reduce` a besoin de la graine `0` pour l’objet vide.',
			en: '`Object.values` returns the values, and `reduce` needs the `0` seed for the empty object.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Clés à valeur nulle', en: 'Keys with a nullish value' },
		signature: 'function nullishKeys(obj) {',
		prompt: {
			fr: 'Renvoie les clés dont la valeur est `null` ou `undefined`, dans l’ordre de l’objet.',
			en: 'Return the keys whose value is `null` or `undefined`, in the object order.'
		},
		examples: [
			['nullishKeys({ a: 1, b: null, c: undefined })', '["b","c"]'],
			['nullishKeys({ a: 0, b: null })', '["b"]'],
			['nullishKeys({})', '[]']
		],
		solution:
			'return Object.entries(obj).filter(([, value]) => value == null).map(([key]) => key);',
		hints: [
			{
				fr: '`0` et `""` sont des valeurs présentes : seules les deux absences comptent.',
				en: '`0` and `""` are present values: only the two absences count.'
			},
			{
				fr: '`Object.entries` pour les paires, `filter` sur la valeur, `map` sur la clé.',
				en: '`Object.entries` for the pairs, `filter` on the value, `map` on the key.'
			}
		],
		why: {
			fr: '`== null` couvre `null` et `undefined` en une seule comparaison ; `!value` emporterait aussi `0` et `""`.',
			en: '`== null` covers `null` and `undefined` in a single comparison; `!value` would also take `0` and `""`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Clé propre', en: 'Own key' },
		signature: 'function hasOwnKey(obj, key) {',
		prompt: {
			fr: 'Renvoie true seulement si `key` appartient à `obj` lui-même, jamais à son prototype.',
			en: 'Return true only when `key` belongs to `obj` itself, never to its prototype.'
		},
		examples: [
			["hasOwnKey({ a: 1 }, 'a')", 'true'],
			["hasOwnKey({}, 'toString')", 'false'],
			["hasOwnKey({ a: undefined }, 'a')", 'true']
		],
		solution: 'return Object.hasOwn(obj, key);',
		hints: [
			{
				fr: '`toString` vient du prototype et ne compte pas ; une clé posée sur `undefined` compte, elle.',
				en: '`toString` comes from the prototype and does not count; a key set to `undefined` does.'
			},
			{
				fr: 'Le test est `Object.hasOwn`, pas l’opérateur `in` qui remonte la chaîne.',
				en: 'The test is `Object.hasOwn`, not the `in` operator that walks the chain.'
			}
		],
		why: {
			fr: '`in` remonte la chaîne de prototypes, et comparer la valeur à `undefined` rate une clé posée sur `undefined`.',
			en: '`in` walks the prototype chain, and comparing the value to `undefined` misses a key set to `undefined`.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Inverser clés et valeurs', en: 'Swap keys and values' },
		signature: 'function invert(obj) {',
		prompt: {
			fr: 'Renvoie un objet dont les clés sont les valeurs de `obj` ; une collision garde la dernière.',
			en: 'Return an object whose keys are the values of `obj`; a collision keeps the last one.'
		},
		examples: [
			['invert({ a: 1, b: 2 })', '{"1":"a","2":"b"}'],
			['invert({ a: 1, b: 1 })', '{"1":"b"}'],
			['invert({})', '{}']
		],
		solution: 'return Object.fromEntries(Object.entries(obj).map(([key, value]) => [value, key]));',
		hints: [
			{
				fr: 'La collision garde la dernière valeur : l’ordre des paires doit être préservé jusqu’au bout.',
				en: 'A collision keeps the last value: the order of the pairs must survive to the end.'
			},
			{
				fr: '`Object.entries`, un `map` qui échange la paire, `Object.fromEntries` pour refermer.',
				en: '`Object.entries`, a `map` swapping the pair, `Object.fromEntries` to close it up.'
			}
		],
		why: {
			fr: 'La paire doit être échangée avant `fromEntries` : `entries` puis `map` donnent les paires, `fromEntries` en refait un objet.',
			en: 'The pair must be swapped before `fromEntries`: `entries` then `map` produce pairs, `fromEntries` turns them back into an object.'
		}
	})
];
