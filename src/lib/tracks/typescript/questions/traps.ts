import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`Object.keys(Object.create({ a: 1 }))` — que rend-il ?',
			en: '`Object.keys(Object.create({ a: 1 }))` — what does it return?'
		},
		['Un tableau vide', "['a']", "['__proto__']", 'Une erreur'],
		0,
		{
			fr: '`Object.keys` ne liste que les propriétés propres : l’héritage prototypal est ignoré.',
			en: '`Object.keys` lists own properties only: prototype inheritance is ignored.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Dans quel ordre `Object.keys({ b: 1, 2: 2, 1: 3 })` rend-il ses clés ?',
			en: 'In what order does `Object.keys({ b: 1, 2: 2, 1: 3 })` return its keys?'
		},
		[
			{ fr: "Les clés entières croissantes, puis les autres : `['1', '2', 'b']`", en: "Integer keys ascending, then the rest: `['1', '2', 'b']`" },
			{ fr: "L’ordre d’écriture : `['b', '2', '1']`", en: "The written order: `['b', '2', '1']`" },
			{ fr: 'Un ordre aléatoire.', en: 'A random order.' },
			{ fr: "Les clés triées comme du texte : `['1', '2', 'b']` par hasard", en: "Keys sorted as text: `['1', '2', 'b']` by accident" }
		],
		0,
		{
			fr: 'Les clés qui sont des entiers passent en premier, triées numériquement ; le reste suit l’ordre d’insertion.',
			en: 'Keys that are integers come first, sorted numerically; the rest follow insertion order.'
		}
	),
	q(
		'moyen',
		{
			fr: '`[NaN].includes(NaN)` et `[NaN].indexOf(NaN)` valent quoi ?',
			en: 'What are `[NaN].includes(NaN)` and `[NaN].indexOf(NaN)`?'
		},
		[
			{ fr: '`true` et `-1`', en: '`true` and `-1`' },
			{ fr: '`true` et `0`', en: '`true` and `0`' },
			{ fr: '`false` et `-1`', en: '`false` and `-1`' },
			{ fr: '`false` et `0`', en: '`false` and `0`' }
		],
		0,
		{
			fr: '`includes` compare comme `===` sauf pour `NaN`, qu’il sait trouver ; `indexOf` utilise `===` et échoue.',
			en: '`includes` compares like `===` except for `NaN`, which it finds; `indexOf` uses `===` and fails.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`const raw: any = JSON.parse(\'{}\'); const name = raw.user.name;` — quel est le type de `name` ?',
			en: '`const raw: any = JSON.parse(\'{}\'); const name = raw.user.name;` — what is the type of `name`?'
		},
		[
			{ fr: '`any` : la contagion suit la chaîne d’accès.', en: '`any`: the contagion follows the access chain.' },
			{ fr: 'Il devient `unknown`.', en: 'It becomes `unknown`.' },
			{ fr: 'Il est inféré normalement.', en: 'It is inferred normally.' },
			{ fr: 'Il devient `never`.', en: 'It becomes `never`.' }
		],
		0,
		{
			fr: '`any` désactive le contrôle sur tout ce qu’il touche : une lecture sur un `any` rend un `any`.',
			en: '`any` turns checking off on everything it touches: a read on an `any` gives an `any` back.'
		}
	),
	q(
		'moyen',
		{
			fr: '`new Array(3)` — que vaut `[0 in new Array(3), new Array(3).length]` ?',
			en: '`new Array(3)` — what is `[0 in new Array(3), new Array(3).length]`?'
		},
		[
			{ fr: '`[false, 3]` : les cases sont vides, pas à zéro.', en: '`[false, 3]`: the slots are empty, not zero.' },
			{ fr: '`[true, 3]`', en: '`[true, 3]`' },
			{ fr: '`[false, 0]`', en: '`[false, 0]`' },
			{ fr: '`[true, 0]`', en: '`[true, 0]`' }
		],
		0,
		{
			fr: 'Un tableau creux a une longueur mais aucune clé : `map` le saute, `fill` le remplit.',
			en: 'A sparse array has a length but no keys: `map` skips it, `fill` fills it.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`typeof []` vaut quoi ?',
			en: 'What is `typeof []`?'
		},
		["'object'", "'array'", "'list'", "'undefined'"],
		0,
		{
			fr: 'Un tableau est un objet : seul `Array.isArray` le distingue d’un objet ordinaire.',
			en: 'An array is an object: only `Array.isArray` tells it from a plain object.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`Object.freeze(obj)` puis `obj.nested.value = 2` : que se passe-t-il ?',
			en: '`Object.freeze(obj)` then `obj.nested.value = 2`: what happens?'
		},
		[
			{ fr: 'L’écriture passe : le gel est superficiel.', en: 'The write goes through: freezing is shallow.' },
			{ fr: 'Rien, `value` est déjà gelé.', en: 'Nothing, `value` is already frozen.' },
			{ fr: 'Erreur de compilation : `nested` est gelé.', en: 'Compile error: `nested` is frozen.' },
			{ fr: 'Une erreur à l’exécution.', en: 'A runtime error.' }
		],
		0,
		{
			fr: '`Object.freeze` ne fige que le premier niveau : les objets imbriqués restent mutables.',
			en: '`Object.freeze` freezes the first level only: nested objects stay mutable.'
		}
	),
	q(
		'difficile',
		{
			fr: '`const xs: readonly number[] = [1]; (xs as number[]).push(2)` : que se passe-t-il ?',
			en: '`const xs: readonly number[] = [1]; (xs as number[]).push(2)`: what happens?'
		},
		[
			{ fr: 'Le tableau reçoit 2 : le cast contourne la règle de type.', en: 'The array receives 2: the cast bypasses the type rule.' },
			{ fr: 'Une erreur à l’exécution.', en: 'A runtime error.' },
			{ fr: 'Rien, `readonly` gèle le tableau.', en: 'Nothing, `readonly` freezes the array.' },
			{ fr: 'Erreur de compilation sur le cast.', en: 'A compile error on the cast.' }
		],
		0,
		{
			fr: '`readonly` n’existe qu’au niveau du type : pour geler vraiment, il faut `Object.freeze`.',
			en: '`readonly` exists in the type system only: to really freeze, you need `Object.freeze`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`{ ...obj }` contre `structuredClone(obj)` : quelle différence ?',
			en: '`{ ...obj }` versus `structuredClone(obj)`: what is the difference?'
		},
		[
			{ fr: 'Le spread copie un niveau, `structuredClone` descend dans les objets.', en: 'The spread copies one level, `structuredClone` goes into nested objects.' },
			{ fr: 'Aucune, les deux sont profonds.', en: 'None, both are deep.' },
			{ fr: 'Le spread descend aussi, mais garde les prototypes.', en: 'The spread goes deep too, but keeps the prototypes.' },
			{ fr: '`structuredClone` ne copie que les tableaux.', en: '`structuredClone` copies arrays only.' }
		],
		0,
		{
			fr: 'Le spread est superficiel : les objets imbriqués restent partagés entre l’original et la copie.',
			en: 'The spread is shallow: nested objects stay shared between the original and the copy.'
		}
	),
	q(
		'moyen',
		{
			fr: '`JSON.parse(JSON.stringify({ when: new Date(), missing: undefined }))` rend quoi ?',
			en: 'What does `JSON.parse(JSON.stringify({ when: new Date(), missing: undefined }))` return?'
		},
		[
			{ fr: 'Un objet avec `when` en chaîne et sans la clé `missing`.', en: 'An object with `when` as a string and no `missing` key.' },
			{ fr: 'Une copie fidèle, `Date` comprise.', en: 'A faithful copy, `Date` included.' },
			{ fr: 'Un objet avec `missing: null`.', en: 'An object with `missing: null`.' },
			{ fr: 'Une erreur de sérialisation.', en: 'A serialisation error.' }
		],
		0,
		{
			fr: 'JSON n’a ni date ni `undefined` : la date devient une chaîne ISO et la clé disparaît.',
			en: 'JSON has neither dates nor `undefined`: the date becomes an ISO string and the key disappears.'
		}
	),
	q(
		'facile',
		{
			fr: '`Object.values(Tone)` sur `enum Tone { Low, High }` : combien d’éléments ?',
			en: '`Object.values(Tone)` on `enum Tone { Low, High }`: how many items?'
		},
		[
			{ fr: 'Quatre : deux noms et deux nombres.', en: 'Four: two names and two numbers.' },
			{ fr: 'Deux : les valeurs seulement.', en: 'Two: the values only.' },
			{ fr: 'Deux : les noms seulement.', en: 'Two: the names only.' },
			{ fr: 'Un tableau vide.', en: 'An empty array.' }
		],
		0,
		{
			fr: 'L’objet porte l’aller et le retour : parcourir ses valeurs ramène les noms avec les nombres.',
			en: 'The object carries both directions: walking its values brings the names with the numbers.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`const value: any = undefined; value.toString()` : que se passe-t-il ?',
			en: '`const value: any = undefined; value.toString()`: what happens?'
		},
		[
			{ fr: 'Un `TypeError` : `undefined` n’a pas de `toString`.', en: 'A `TypeError`: `undefined` has no `toString`.' },
			{ fr: 'La chaîne `\'undefined\'`.', en: 'The string `\'undefined\'`.' },
			{ fr: 'Un chaîne vide.', en: 'An empty string.' },
			{ fr: 'Refusé à la compilation, donc rien.', en: 'Refused at compile time, so nothing.' }
		],
		0,
		{
			fr: '`String(value)` accepte tout, `value.toString()` demande une valeur : deux conversions différentes.',
			en: '`String(value)` accepts anything, `value.toString()` needs a value: two different conversions.'
		}
	),
	q(
		'moyen',
		{
			fr: '`\'toString\' in {}` vaut `true` : pourquoi ?',
			en: '`\'toString\' in {}` is `true`: why?'
		},
		[
			{ fr: '`in` regarde aussi la chaîne de prototypes.', en: '`in` also looks down the prototype chain.' },
			{ fr: '`in` crée la clé au passage.', en: '`in` creates the key on the way.' },
			{ fr: '`toString` est une propriété propre de tout objet.', en: '`toString` is an own property of every object.' },
			{ fr: 'C’est un bug de V8.', en: 'It is a V8 bug.' }
		],
		0,
		{
			fr: '`in` traverse l’héritage : pour ne tester que l’objet, il faut `Object.hasOwn`.',
			en: '`in` walks inheritance: to test the object alone, use `Object.hasOwn`.'
		}
	)
];
