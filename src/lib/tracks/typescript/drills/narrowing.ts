import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Nom du type', en: 'Type name' },
		signature: 'function kindOf(value: string | number): string {',
		prompt: {
			fr: "Rends `'number'` ou `'string'`, selon la valeur reçue.",
			en: "Return `'number'` or `'string'`, depending on the value received."
		},
		examples: [
			['kindOf(42)', '"number"'],
			['kindOf("42")', '"string"']
		],
		solution: "return typeof value === 'number' ? 'number' : 'string';",
		hints: [
			{
				fr: 'Le type de la valeur est disponible à l’exécution, contrairement à l’annotation.',
				en: 'The value’s own type is available at runtime, unlike the annotation.'
			},
			{
				fr: '`typeof` rend une chaîne, à comparer avec une égalité stricte.',
				en: '`typeof` returns a string, compared with strict equality.'
			}
		],
		why: {
			fr: 'Le test `typeof` rétrécit l’union côté types, et c’est aussi lui qui décide à l’exécution.',
			en: 'The `typeof` test narrows the union in the type system, and it is also what decides at runtime.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Garde de type', en: 'Type guard' },
		signature: 'function isText(value: unknown): value is string {',
		prompt: {
			fr: 'Rends un booléen qui certifie, pour le compilateur, que la valeur est une chaîne.',
			en: 'Return a boolean that certifies, for the compiler, that the value is a string.'
		},
		examples: [
			['isText("a")', 'true'],
			['isText(1)', 'false']
		],
		solution: "return typeof value === 'string';",
		hints: [
			{
				fr: 'Le corps doit rendre un booléen que l’exécution calcule vraiment.',
				en: 'The body must return a boolean the runtime really computes.'
			},
			{
				fr: 'Le prédicat `value is string` s’écrit dans le type de retour, pas dans le corps.',
				en: 'The `value is string` predicate lives in the return type, not in the body.'
			}
		],
		why: {
			fr: 'Le prédicat est effacé : il ne reste qu’un booléen, que l’appelant utilise pour rétrécir.',
			en: 'The predicate is erased: only a boolean remains, which the caller uses to narrow.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Aire d’une forme', en: 'Area of a shape' },
		signature:
			"function area(shape: { kind: 'circle'; r: number } | { kind: 'square'; side: number }): number {",
		prompt: {
			fr: 'Calcule l’aire selon `kind` : `Math.PI * r ** 2` pour un cercle, `side ** 2` pour un carré.',
			en: 'Compute the area from `kind`: `Math.PI * r ** 2` for a circle, `side ** 2` for a square.'
		},
		examples: [
			['area({ kind: "square", side: 3 })', '9'],
			['area({ kind: "circle", r: 1 }).toFixed(2)', '"3.14"']
		],
		solution: [
			"if (shape.kind === 'circle') return Math.PI * shape.r ** 2;",
			'return shape.side ** 2;'
		].join('\n'),
		hints: [
			{
				fr: 'La propriété commune découpe l’union : chaque branche ne voit que son membre.',
				en: 'The shared property splits the union: each branch sees its own member only.'
			},
			{
				fr: 'Après le test sur `kind`, l’autre forme est la seule qui reste, sans second test.',
				en: 'After the `kind` test, the other shape is the only one left, with no second test.'
			}
		],
		why: {
			fr: 'Le rétrécissement suit la branche : écrire `shape.side` côté cercle ne compile pas.',
			en: 'Narrowing follows the branch: writing `shape.side` on the circle side does not compile.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Une valeur, plusieurs formes', en: 'One value, several shapes' },
		signature: 'function asList(value: string | string[]): string[] {',
		prompt: {
			fr: 'Rends toujours un tableau : une chaîne devient un tableau d’un élément, un tableau reste tel quel.',
			en: 'Always return an array: a string becomes a one-item array, an array stays as is.'
		},
		examples: [
			['asList("a")', '["a"]'],
			['asList(["a", "b"])', '["a","b"]']
		],
		solution: 'return Array.isArray(value) ? value : [value];',
		hints: [
			{
				fr: 'Deux formes possibles, une seule sortie : un test suffit à séparer les cas.',
				en: 'Two possible shapes, one output: a single test separates the cases.'
			},
			{
				fr: '`Array.isArray` reconnaît le tableau, et `typeof` distinguerait mal un objet d’un tableau.',
				en: '`Array.isArray` recognises the array, where `typeof` would confuse an object and an array.'
			}
		],
		why: {
			fr: '`Array.isArray` rétrécit vers `string[]` ici, et évite qu’une chaîne soit découpée en caractères.',
			en: '`Array.isArray` narrows to `string[]` here, and stops a string from being split into characters.'
		}
	})
];
