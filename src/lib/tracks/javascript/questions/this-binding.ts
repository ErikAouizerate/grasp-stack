import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Dans un module ES, `const f = o.read; f()` : que vaut `this` dans `read` ?',
			en: 'In an ES module, `const f = o.read; f()`: what is `this` inside `read`?'
		},
		['undefined', 'o', 'globalThis', 'null'],
		0,
		{
			fr: 'Un module est strict et un appel nu ne fixe aucun receveur : `this` vaut `undefined`, pas l’objet d’origine.',
			en: 'A module is strict and a bare call sets no receiver: `this` is `undefined`, not the original object.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que vaut `this` à la racine d’un module ES ?',
			en: 'What is `this` at the top level of an ES module?'
		},
		['undefined', 'globalThis', 'null', '{}'],
		0,
		{
			fr: 'Le code d’un module est strict et n’a pas de receveur : `this` vaut `undefined`, là où un script classique donne `globalThis`.',
			en: 'Module code is strict and has no receiver: `this` is `undefined`, whereas a classic script gives `globalThis`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Dans un module ES, `function f() { return this; }` : que vaut `f.call(null)` ?',
			en: 'In an ES module, `function f() { return this; }`: what is `f.call(null)`?'
		},
		['null', 'undefined', 'globalThis', 'TypeError'],
		0,
		{
			fr: 'Une fonction stricte garde le receveur tel quel : `call(null)` donne `null`, alors qu’une fonction non stricte recevrait `globalThis`.',
			en: 'A strict function keeps the receiver as given: `call(null)` yields `null`, where a non-strict function would receive `globalThis`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: "`function outer() { const f = () => this; return f.call({ n: 1 }); }` puis `outer.call({ tag: 'outer' })` : que vaut le résultat ?",
			en: "`function outer() { const f = () => this; return f.call({ n: 1 }); }` then `outer.call({ tag: 'outer' })`: what is the result?"
		},
		["{ tag: 'outer' }", '{ n: 1 }', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Une arrow ignore le receveur de `call` et garde le `this` de la fonction qui l’a créée : `outer` transmet le sien.',
			en: 'An arrow ignores the `call` receiver and keeps the `this` of the function that created it: `outer` passes its own down.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`const { double } = { n: 2, get double() { return this.n * 2; } }` : que vaut `double` ?',
			en: '`const { double } = { n: 2, get double() { return this.n * 2; } }`: what is `double`?'
		},
		['4', 'undefined', '() => 4', 'TypeError'],
		0,
		{
			fr: 'La déstructuration lit la propriété : le getter s’exécute aussitôt, avec l’objet comme `this`.',
			en: 'Destructuring reads the property: the getter runs immediately, with the object as `this`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Dans une méthode, une fonction imbriquée écrite avec `function` puis appelée nue lit `this.n` : que se passe-t-il ?',
			en: 'Inside a method, a nested `function` called bare reads `this.n`: what happens?'
		},
		['TypeError', '2', 'undefined', 'SyntaxError'],
		0,
		{
			fr: 'La fonction imbriquée n’hérite pas du `this` de la méthode : appelée nue dans un module strict, elle reçoit `undefined` et `this.n` lève.',
			en: 'The nested function does not inherit the method’s `this`: called bare in a strict module it receives `undefined`, and `this.n` throws.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`[1].map(new C().read)` où `read() { return this; }` est une méthode de classe : que contient le tableau ?',
			en: '`[1].map(new C().read)` where `read() { return this; }` is a class method: what does the array contain?'
		},
		['[undefined]', '[1]', '[globalThis]', '[null]'],
		0,
		{
			fr: '`map` appelle le callback sans receveur : la méthode, stricte, reçoit `undefined`, quel que soit l’objet de départ.',
			en: '`map` calls the callback with no receiver: the strict method receives `undefined`, whatever object it came from.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`class C { n = 1; read = () => this.n; }` : que vaut `const { read } = new C(); read()` ?',
			en: '`class C { n = 1; read = () => this.n; }`: what is `const { read } = new C(); read()`?'
		},
		['1', 'undefined', 'TypeError', 'null'],
		0,
		{
			fr: 'Un champ arrow capture l’instance à la construction : la référence détachée lit encore `this.n`.',
			en: 'An arrow field captures the instance at construction: the detached reference still reads `this.n`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`[1].map(function () { return this.n; }, { n: 3 })` : que vaut le résultat ?',
			en: '`[1].map(function () { return this.n; }, { n: 3 })`: what is the result?'
		},
		['[3]', '[undefined]', '[null]', 'TypeError'],
		0,
		{
			fr: 'Le deuxième argument de `map` fixe le `this` du callback : sans lui, la fonction non stricte lirait `globalThis`.',
			en: 'The second argument of `map` sets the callback’s `this`: without it, the non-strict function would read `globalThis`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`const g = fn.bind(a); g.call(b)` : quel receveur `fn` voit-elle ?',
			en: '`const g = fn.bind(a); g.call(b)`: which receiver does `fn` see?'
		},
		['a', 'b', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Une fonction déjà liée ignore tout nouveau receveur : `call` ne remplace pas la liaison.',
			en: 'An already bound function ignores any new receiver: `call` does not replace the binding.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Dans un module ES, `f.call(1)` où `f` renvoie `typeof this` : que vaut le résultat ?',
			en: 'In an ES module, `f.call(1)` where `f` returns `typeof this`: what is the result?'
		},
		["'number'", "'object'", "'undefined'", 'TypeError'],
		0,
		{
			fr: 'Une fonction stricte ne boxe pas le receveur : `this` reste le nombre `1`, alors qu’une fonction non stricte recevrait un objet `Number`.',
			en: 'A strict function does not box the receiver: `this` stays the number `1`, where a non-strict function would receive a `Number` object.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`function F() { this.n = 1; } const G = F.bind({ n: 2 });` : que vaut `new G().n` ?',
			en: '`function F() { this.n = 1; } const G = F.bind({ n: 2 });`: what is `new G().n`?'
		},
		['1', '2', 'undefined', 'TypeError'],
		0,
		{
			fr: '`new` ignore le receveur lié : la fonction liée construit une instance neuve et `this` est cet objet.',
			en: '`new` ignores the bound receiver: the bound function builds a fresh instance and `this` is that object.'
		},
		{ mono: true }
	)
];
