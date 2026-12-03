import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Toujours une promesse', en: 'Always a promise' },
		'function returnsPromise(fn) {',
		{
			fr: 'Renvoie `true` si appeler `fn` rend une promesse.',
			en: 'Return `true` if calling `fn` yields a promise.'
		},
		[
			['returnsPromise(async () => 1)', 'true'],
			['returnsPromise(() => 1)', 'false']
		],
		['return', 'fn()', 'instanceof', 'Promise;'],
		['typeof fn === "async"', 'fn() instanceof Function', 'fn.constructor === Promise'],
		{
			fr: '`async` enveloppe la valeur de retour dans une promesse : `instanceof Promise` le vérifie sans attendre.',
			en: '`async` wraps the return value in a promise: `instanceof Promise` checks it without waiting.'
		},
		'return fn() instanceof Promise;'
	),
	d(
		'facile',
		{ fr: 'Nom du constructeur', en: 'Constructor name' },
		'function isAsync(fn) {',
		{
			fr: 'Renvoie `true` si `fn` a été déclarée avec `async`.',
			en: 'Return `true` if `fn` was declared with `async`.'
		},
		[
			['isAsync(async () => 1)', 'true'],
			['isAsync(() => 1)', 'false']
		],
		['return', 'fn.constructor.name', '===', "'AsyncFunction'", ';'],
		[
			'typeof fn === "async"',
			'fn instanceof Promise',
			'fn.name === "AsyncFunction"',
			'fn.constructor === Promise'
		],
		{
			fr: 'Une fonction `async` est une `AsyncFunction`, pas une `Function` : c’est son constructeur qui le dit, pas son nom.',
			en: 'An `async` function is an `AsyncFunction`, not a `Function`: its constructor says so, not its name.'
		},
		"return fn.constructor.name === 'AsyncFunction';"
	),
	d(
		'moyen',
		{ fr: 'Promise.resolve et identité', en: 'Promise.resolve and identity' },
		'function samePromise(p) {',
		{
			fr: 'Renvoie `true` si `Promise.resolve` rend `p` elle-même.',
			en: 'Return `true` if `Promise.resolve` returns `p` itself.'
		},
		[
			['samePromise(Promise.resolve(1))', 'true'],
			['samePromise({ then(resolve) { resolve(1); } })', 'false']
		],
		['return', 'Promise.resolve(', 'p', ')', '===', 'p', ';'],
		[
			'Promise.resolve(p) == p',
			'p === p',
			'Promise.resolve(p) instanceof Promise',
			'Promise.resolve(p).then(() => true)'
		],
		{
			fr: '`Promise.resolve` rend une promesse native telle quelle, mais enveloppe un simple thenable : l’identité ne vaut que pour une vraie promesse.',
			en: '`Promise.resolve` returns a native promise as is, but wraps a plain thenable: identity only holds for a real promise.'
		},
		'return Promise.resolve(p) === p;'
	),
	d(
		'moyen',
		{ fr: 'Démarrage synchrone', en: 'Synchronous start' },
		'function startsSync(fn) {',
		{
			fr: 'Passe un tableau à `fn`, puis renvoie ce que `fn` y a écrit avant son premier `await`.',
			en: 'Pass an array to `fn`, then return what `fn` wrote into it before its first `await`.'
		},
		[
			["startsSync((seen) => { seen.push('a'); })", '["a"]'],
			["startsSync(async (seen) => { await null; seen.push('a'); })", '[]']
		],
		['const', 'seen', '=', '[];', 'fn(', 'seen', ');', '\n', 'return', 'seen;'],
		['return fn(seen);', 'fn(seen); return [];', 'return seen.length;'],
		{
			fr: 'Le corps d’une fonction `async` s’exécute en synchrone jusqu’au premier `await` : ce qui est écrit après n’est pas encore là.',
			en: 'An `async` function’s body runs synchronously until the first `await`: what is written after it is not there yet.'
		},
		'const seen = []; fn(seen);\nreturn seen;'
	)
];
