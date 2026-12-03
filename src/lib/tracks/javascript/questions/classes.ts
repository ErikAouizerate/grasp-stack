import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: '`new C()` écrit avant `class C {}` dans le même module : que se passe-t-il ?',
			en: '`new C()` written before `class C {}` in the same module: what happens?'
		},
		[
			'ReferenceError',
			'TypeError',
			'SyntaxError',
			{ fr: 'l’instance est créée', en: 'the instance is created' }
		],
		0,
		{
			fr: 'Une déclaration de classe n’est pas hissée comme une fonction : l’utiliser avant sa ligne lève une `ReferenceError`.',
			en: 'A class declaration is not hoisted like a function: using it before its line throws a `ReferenceError`.'
		}
	),
	q(
		'facile',
		{
			fr: '`new (() => {})()` : que se passe-t-il ?',
			en: '`new (() => {})()`: what happens?'
		},
		['TypeError', 'ReferenceError', 'SyntaxError', { fr: 'un objet vide est créé', en: 'an empty object is created' }],
		0,
		{
			fr: 'Une arrow n’a pas de `[[Construct]]` : `new` sur une fonction qui n’est pas un constructeur lève une `TypeError`.',
			en: 'An arrow has no `[[Construct]]`: `new` on a function that is not a constructor throws a `TypeError`.'
		}
	),
	q(
		'facile',
		{
			fr: "`Object.hasOwn(new C(), 'read')` où `read` est une méthode de classe : que vaut le résultat ?",
			en: "`Object.hasOwn(new C(), 'read')` where `read` is a class method: what is the result?"
		},
		['false', 'true', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Les méthodes vivent sur `C.prototype` : `hasOwn` ne voit que les propriétés propres de l’instance, donc les champs.',
			en: 'Methods live on `C.prototype`: `hasOwn` only sees the instance’s own properties, that is its fields.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`class C { list = []; }` : que vaut `new C().list === new C().list` ?',
			en: '`class C { list = []; }`: what is `new C().list === new C().list`?'
		},
		['false', 'true', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Un champ est évalué à chaque construction : deux instances ne partagent pas le même tableau.',
			en: 'A field is evaluated on every construction: two instances do not share the same array.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`class C { static n = 1; }` : que vaut `new C().n` ?',
			en: '`class C { static n = 1; }`: what is `new C().n`?'
		},
		['undefined', '1', 'null', 'TypeError'],
		0,
		{
			fr: '`static` attache la propriété au constructeur : l’instance n’en hérite pas.',
			en: '`static` attaches the property to the constructor: the instance does not inherit it.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`class C { #n = 1; }` : que vaut `JSON.stringify(new C())` ?',
			en: '`class C { #n = 1; }`: what is `JSON.stringify(new C())`?'
		},
		["'{}'", "'{\"#n\":1}'", "'{\"n\":1}'", 'TypeError'],
		0,
		{
			fr: "Un champ `#` n’est pas une propriété énumérable : `JSON.stringify` l’ignore et rend `'{}'`.",
			en: "A `#` field is not an enumerable property: `JSON.stringify` ignores it and yields `'{}'`."
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Dans `class D extends B`, le constructeur affecte `this.x` avant d’appeler `super()` : que se passe-t-il ?',
			en: 'In `class D extends B`, the constructor assigns `this.x` before calling `super()`: what happens?'
		},
		[
			'ReferenceError',
			'TypeError',
			'SyntaxError',
			{ fr: 'l’affectation passe inaperçue', en: 'the assignment goes unnoticed' }
		],
		0,
		{
			fr: 'Tant que `super()` n’a pas rendu, `this` n’existe pas : y toucher lève une `ReferenceError`.',
			en: 'Until `super()` returns, `this` does not exist: touching it throws a `ReferenceError`.'
		}
	),
	q(
		'moyen',
		{
			fr: '`class D extends B {}` sans constructeur, `B` stockant son argument dans `n` : que vaut `new D(3).n` ?',
			en: '`class D extends B {}` with no constructor, `B` storing its argument in `n`: what is `new D(3).n`?'
		},
		['3', 'undefined', 'TypeError', 'null'],
		0,
		{
			fr: 'Une sous-classe sans constructeur en reçoit un qui relaie ses arguments à `super`.',
			en: 'A subclass without a constructor gets one that forwards its arguments to `super`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`class C { constructor() { this.n = 1; return { n: 2 }; } }` : que vaut `new C().n` ?',
			en: '`class C { constructor() { this.n = 1; return { n: 2 }; } }`: what is `new C().n`?'
		},
		['2', '1', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Un constructeur qui renvoie un objet remplace `this` ; renvoyer une primitive, elle, serait ignoré.',
			en: 'A constructor that returns an object replaces `this`; returning a primitive would be ignored.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`class C { read() { return this; } }` : que vaut `const { read } = new C(); read()` ?',
			en: '`class C { read() { return this; } }`: what is `const { read } = new C(); read()`?'
		},
		['undefined', 'globalThis', 'null', 'TypeError'],
		0,
		{
			fr: 'Le corps d’une classe est strict : une méthode détachée reçoit `undefined`, pas `globalThis`.',
			en: 'A class body is strict: a detached method receives `undefined`, not `globalThis`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: "Un constructeur parent appelle `this.label()`, que la sous-classe surcharge pour lire son champ `text = 'x'` : que renvoie l’appel du parent ?",
			en: "A parent constructor calls `this.label()`, which the subclass overrides to read its `text = 'x'` field: what does the parent's call return?"
		},
		['undefined', "'x'", 'TypeError', 'null'],
		0,
		{
			fr: "Les champs de la sous-classe sont initialisés après `super()` : l’appel du parent arrive avant `text = 'x'`.",
			en: "Subclass fields are initialised after `super()`: the parent's call happens before `text = 'x'`."
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`const b = new B(); Object.setPrototypeOf(b, null);` : que vaut `b instanceof B` ?',
			en: '`const b = new B(); Object.setPrototypeOf(b, null);`: what is `b instanceof B`?'
		},
		['false', 'true', 'TypeError', 'undefined'],
		0,
		{
			fr: '`instanceof` remonte la chaîne de prototypes actuelle : couper le lien de l’instance la sort de la classe.',
			en: '`instanceof` walks the current prototype chain: cutting the instance’s link takes it out of the class.'
		},
		{ mono: true }
	)
];
