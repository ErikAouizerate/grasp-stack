import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'moyen',
		title: { fr: 'Ordre des clés', en: 'Key order' },
		signature: 'function keysOf(record: Record<string, string>): string[] {',
		prompt: {
			fr: 'Rends les clés dans l’ordre où le moteur les énumère.',
			en: 'Return the keys in the order the engine enumerates them.'
		},
		examples: [
			['keysOf({ b: "x", 2: "y", 1: "z" })', '["1","2","b"]'],
			['keysOf({ name: "ada", role: "dev" })', '["name","role"]']
		],
		solution: 'return Object.keys(record);',
		hints: [
			{
				fr: 'L’ordre n’est pas celui du code écrit : le moteur a ses règles.',
				en: 'The order is not the one written in the code: the engine has its own rules.'
			},
			{
				fr: '`Object.keys` applique ces règles, sans tri supplémentaire.',
				en: '`Object.keys` applies those rules, with no extra sort.'
			}
		],
		why: {
			fr: 'Les clés entières sortent d’abord, par ordre croissant ; les autres suivent l’ordre d’insertion.',
			en: 'Integer keys come first, ascending; the others follow insertion order.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Chercher NaN', en: 'Find NaN' },
		signature: 'function hasNaN(values: number[]): boolean {',
		prompt: {
			fr: 'Dis si le tableau contient `NaN`, sans boucle écrite à la main.',
			en: 'Say whether the array contains `NaN`, with no hand-written loop.'
		},
		examples: [
			['hasNaN([1, NaN])', 'true'],
			['hasNaN([1, 2])', 'false']
		],
		solution: 'return values.includes(NaN);',
		hints: [
			{
				fr: 'La comparaison habituelle échoue sur `NaN` : il faut une méthode qui le traite.',
				en: 'The usual comparison fails on `NaN`: you need a method that handles it.'
			},
			{
				fr: '`includes` sait trouver `NaN`, contrairement à `indexOf`.',
				en: '`includes` can find `NaN`, unlike `indexOf`.'
			}
		],
		why: {
			fr: '`indexOf(NaN)` rend toujours `-1` : `NaN` n’est égal à rien, pas même à lui-même.',
			en: '`indexOf(NaN)` always returns `-1`: `NaN` equals nothing, not even itself.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Clés propres', en: 'Own keys' },
		signature: 'function ownKeys(value: object): string[] {',
		prompt: {
			fr: 'Rends les clés de l’objet lui-même, sans celles héritées.',
			en: 'Return the object’s own keys, without the inherited ones.'
		},
		examples: [
			['ownKeys({ a: 1, b: 2 })', '["a","b"]'],
			['ownKeys(Object.assign(Object.create({ inherited: 1 }), { own: 2 }))', '["own"]']
		],
		solution: 'return Object.keys(value);',
		hints: [
			{
				fr: 'Un objet peut porter des propriétés qu’il n’a pas déclarées : elles viennent du prototype.',
				en: 'An object may carry properties it never declared: they come from the prototype.'
			},
			{
				fr: '`Object.keys` ne liste que les propriétés propres et énumérables.',
				en: '`Object.keys` lists own enumerable properties only.'
			}
		],
		why: {
			fr: '`for...in` aurait ramené `inherited` : `Object.keys` filtre sur la propriété réelle.',
			en: '`for...in` would have brought back `inherited`: `Object.keys` filters on real ownership.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Copie en surface', en: 'Shallow copy' },
		signature: 'function clone<T extends object>(value: T): T {',
		prompt: {
			fr: 'Rends une copie de l’objet ; le premier niveau est séparé, les objets imbriqués restent partagés.',
			en: 'Return a copy of the object; the first level is separate, nested objects stay shared.'
		},
		examples: [
			['clone({ a: 1 })', '{"a":1}'],
			[
				'(() => { const src = { nested: { n: 1 } }; const copy = clone(src); copy.nested.n = 2; return src.nested.n; })()',
				'2'
			]
		],
		solution: 'return { ...value };',
		hints: [
			{
				fr: 'Un nouvel objet, avec les mêmes propriétés reprises une à une.',
				en: 'A new object, with the same properties copied one by one.'
			},
			{
				fr: 'Un spread suffit : il copie les références, pas les objets qu’elles désignent.',
				en: 'A spread is enough: it copies the references, not the objects they point to.'
			}
		],
		why: {
			fr: 'Le spread est superficiel : `nested` désigne le même objet dans les deux copies.',
			en: 'The spread is shallow: `nested` points to the same object in both copies.'
		}
	})
];
