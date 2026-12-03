import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Lier une fonction à son receveur', en: 'Bind a function to its receiver' },
		'function bindTo(fn, receiver) {',
		{
			fr: 'Renvoie le résultat de `fn` appelée avec `receiver` comme `this`.',
			en: 'Return the result of `fn` called with `receiver` as `this`.'
		},
		[
			['bindTo(function () { return this.n; }, { n: 2 })', '2'],
			['bindTo(function () { return this === undefined; }, {})', 'false']
		],
		['return', 'fn', '.bind(', 'receiver', ')();'],
		['fn(receiver)', 'fn.bind(receiver)', 'receiver.fn()', 'fn.bind(receiver).call(null)'],
		{
			fr: '`bind` fabrique une fonction dont le receveur est figé : sans l’appel `()`, on renverrait la fonction.',
			en: '`bind` builds a function with a frozen receiver: without the `()` call, you would return the function.'
		},
		'return fn.bind(receiver)();'
	),
	d(
		'facile',
		{ fr: 'Arrow et receveur hérité', en: 'Arrow and inherited receiver' },
		'function readThis() {',
		{
			fr: 'Lis `this.name` depuis une arrow déclarée dans la fonction, puis renvoie le résultat.',
			en: 'Read `this.name` from an arrow declared inside the function, then return the result.'
		},
		[
			["readThis.call({ name: 'ada' })", '"ada"'],
			["readThis.call({ name: '' })", '""']
		],
		['const', 'read', '=', '()', '=>', 'this.name;', '\n', 'return', 'read', '();'],
		[
			'const read = function () { return this.name; };',
			'return read;',
			'const read = () => name;'
		],
		{
			fr: 'L’arrow n’a pas de `this` propre : elle lit celui de la fonction qui l’a créée, donc le receveur du `call`.',
			en: 'The arrow has no `this` of its own: it reads the one of the function that created it, so the `call` receiver.'
		},
		'const read = () => this.name;\nreturn read();'
	),
	d(
		'moyen',
		{ fr: 'Lier deux fois', en: 'Bind twice' },
		'function firstReceiver(one, two, fn) {',
		{
			fr: 'Lie `fn` à `one`, puis à `two`, appelle le résultat et renvoie sa valeur.',
			en: 'Bind `fn` to `one`, then to `two`, call the result, and return its value.'
		},
		[
			['firstReceiver({ n: 1 }, { n: 2 }, function () { return this.n; })', '1'],
			['firstReceiver({ n: 1 }, undefined, function () { return this.n; })', '1']
		],
		['return', 'fn', '.bind(', 'one', ').bind(', 'two', ')();'],
		['fn.bind(two).bind(one)()', 'fn.bind(one, two)()', 'fn.call(two)()'],
		{
			fr: 'Une fonction liée ignore le second `bind` : le premier receveur reste le bon.',
			en: 'A bound function ignores the second `bind`: the first receiver stays.'
		},
		'return fn.bind(one).bind(two)();'
	),
	d(
		'moyen',
		{ fr: 'Receveur explicite d’une méthode détachée', en: 'Explicit receiver of a detached method' },
		'function readFor(object, receiver) {',
		{
			fr: 'Détache `read` de `object`, puis appelle-la avec `receiver` comme `this`.',
			en: 'Detach `read` from `object`, then call it with `receiver` as `this`.'
		},
		[
			["readFor({ name: 'ada', read() { return this.name; } }, { name: 'bob' })", '"bob"'],
			["readFor({ name: 'ada', read() { return this.name; } }, {})", 'undefined']
		],
		['const', '{', 'read', '}', '=', 'object;', '\n', 'return', 'read.call(', 'receiver', ');'],
		['return object.read();', 'return read();', 'return read.bind(receiver);'],
		{
			fr: 'Une référence détachée perd son objet : `call` est ce qui remet le receveur, et l’objet d’origine n’a plus voix au chapitre.',
			en: 'A detached reference loses its object: `call` puts the receiver back, and the original object no longer has a say.'
		},
		'const { read } = object;\nreturn read.call(receiver);'
	)
];
