import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `{} === {}` ?', en: 'What is `{} === {}`?' },
		['false', 'true', 'TypeError', 'undefined'],
		0,
		{
			fr: 'Deux littéraux distincts sont deux objets distincts : `===` compare la référence, jamais le contenu.',
			en: 'Two distinct literals are two distinct objects: `===` compares the reference, never the content.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: "Avec `const o = { 1: 'a' }`, que vaut `o['1']` ?",
			en: "With `const o = { 1: 'a' }`, what is `o['1']`?"
		},
		["'a'", 'undefined', "'1'", 'NaN'],
		0,
		{
			fr: "Toute clé d’objet est une chaîne : `1` et `'1'` désignent la même entrée.",
			en: "Every object key is a string: `1` and `'1'` name the same entry."
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: "Que rend `Object.keys({ ...'ab' })` ?",
			en: "What does `Object.keys({ ...'ab' })` return?"
		},
		["['0', '1']", "['a', 'b']", '[]', 'TypeError'],
		0,
		{
			fr: "Une chaîne se répartit par index : les clés sont `'0'` et `'1'`, pas les lettres.",
			en: "A string spreads by index: the keys are `'0'` and `'1'`, not the letters."
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Avec `const a = { n: { v: 1 } }` et `const b = { ...a }`, que vaut `a.n.v` après `b.n.v = 2` ?',
			en: 'With `const a = { n: { v: 1 } }` and `const b = { ...a }`, what is `a.n.v` after `b.n.v = 2`?'
		},
		['2', '1', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Le spread copie les références : `a.n` et `b.n` pointent sur le même objet.',
			en: 'Spread copies references: `a.n` and `b.n` point at the same object.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Avec `const o = { a: 1 }`, que vaut `Object.keys(o).length` après `o.a = undefined` ?',
			en: 'With `const o = { a: 1 }`, what is `Object.keys(o).length` after `o.a = undefined`?'
		},
		['1', '0', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Poser `undefined` garde la clé ; seul `delete o.a` la retire de l’objet.',
			en: 'Setting `undefined` keeps the key; only `delete o.a` removes it from the object.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `Object.keys({ b: 1, 2: 1, a: 1, 1: 1 })` ?',
			en: 'What does `Object.keys({ b: 1, 2: 1, a: 1, 1: 1 })` return?'
		},
		["['1', '2', 'b', 'a']", "['b', '2', 'a', '1']", "['1', '2', 'a', 'b']", "['b', 'a', '1', '2']"],
		0,
		{
			fr: 'Les clés entières passent en tête, triées par valeur, avant les chaînes restées dans leur ordre d’insertion.',
			en: 'Integer keys come first, sorted by value, before the strings that keep their insertion order.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `const target = { x: 1 }`, que vaut `target.x` après `Object.assign(target, { x: 2 })` ?',
			en: 'With `const target = { x: 1 }`, what is `target.x` after `Object.assign(target, { x: 2 })`?'
		},
		['2', '1', 'undefined', 'TypeError'],
		0,
		{
			fr: '`Object.assign` écrit dans son premier argument, la cible, et le renvoie : il ne fabrique pas une copie.',
			en: '`Object.assign` writes into its first argument, the target, and returns it: it does not build a copy.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Avec `const o = Object.create({ inherited: 1 }); o.own = 2;`, que vaut `Object.keys(o).length` ?',
			en: 'With `const o = Object.create({ inherited: 1 }); o.own = 2;`, what is `Object.keys(o).length`?'
		},
		['1', '2', '0', 'TypeError'],
		0,
		{
			fr: '`Object.keys` ne voit que les clés propres ; `for...in` parcourt aussi les clés héritées.',
			en: '`Object.keys` only sees own keys; `for...in` also walks the inherited ones.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: "Que vaut `'toString' in {}` ?", en: "What is `'toString' in {}`?" },
		['true', 'false', 'TypeError', 'undefined'],
		0,
		{
			fr: '`in` remonte la chaîne de prototypes, et `toString` vient de `Object.prototype` : `Object.hasOwn` vaut `false`.',
			en: '`in` walks the prototype chain, and `toString` comes from `Object.prototype`: `Object.hasOwn` is `false`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `a` pour `const { a = 1 } = { a: null }` ?',
			en: 'What is `a` for `const { a = 1 } = { a: null }`?'
		},
		['null', '1', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Une valeur par défaut ne remplace que `undefined` : `null` est une valeur présente, elle reste.',
			en: 'A default only replaces `undefined`: `null` is a present value, so it stays.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que rend `Object.keys(JSON.parse(JSON.stringify({ n: NaN, u: undefined })))` ?',
			en: 'What does `Object.keys(JSON.parse(JSON.stringify({ n: NaN, u: undefined })))` return?'
		},
		["['n']", "['n', 'u']", '[]', 'TypeError'],
		0,
		{
			fr: '`JSON` ne connaît ni `undefined` ni `NaN` : la clé `u` disparaît, et `NaN` devient `null` sous `n`.',
			en: '`JSON` knows neither `undefined` nor `NaN`: the `u` key disappears, and `NaN` becomes `null` under `n`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Avec `const o = { a: null }`, que vaut `o?.a.b` ?',
			en: 'With `const o = { a: null }`, what is `o?.a.b`?'
		},
		['TypeError', 'undefined', 'null', 'false'],
		0,
		{
			fr: '`?.` ne court-circuite que la valeur juste avant lui : `o` existe, donc `.b` s’applique à `null` et lève.',
			en: '`?.` only short-circuits the value just before it: `o` exists, so `.b` applies to `null` and throws.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Avec `const o = Object.freeze({ inner: { v: 1 } })`, que vaut `o.inner.v` après `o.inner.v = 2` ?',
			en: 'With `const o = Object.freeze({ inner: { v: 1 } })`, what is `o.inner.v` after `o.inner.v = 2`?'
		},
		['2', '1', 'TypeError', 'undefined'],
		0,
		{
			fr: '`Object.freeze` est superficiel : il gèle la référence `inner`, pas l’objet vers lequel elle pointe.',
			en: '`Object.freeze` is shallow: it freezes the `inner` reference, not the object it points to.'
		},
		{ mono: true }
	)
];
