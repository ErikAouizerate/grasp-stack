import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: "`setTimeout(f, 0); Promise.resolve().then(g); h();` : dans quel ordre s’exécutent `h`, `g` et `f` ?",
			en: '`setTimeout(f, 0); Promise.resolve().then(g); h();`: in what order do `h`, `g` and `f` run?'
		},
		['h g f', 'h f g', 'g h f', 'f g h'],
		0,
		{
			fr: 'Le corps synchrone passe d’abord, les microtâches `then` ensuite, la macrotâche du timer en dernier.',
			en: 'The synchronous body runs first, the `then` microtasks next, the timer macrotask last.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`async function f() { return 1; }` : que vaut `f() instanceof Promise` ?',
			en: '`async function f() { return 1; }`: what is `f() instanceof Promise`?'
		},
		['true', 'false', '1', 'TypeError'],
		0,
		{
			fr: 'Une fonction `async` renvoie toujours une promesse, même quand son corps rend une valeur.',
			en: 'An `async` function always returns a promise, even when its body returns a value.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: "`async function f() { log('a'); await 1; log('b'); } f(); log('c');` : dans quel ordre ?",
			en: "`async function f() { log('a'); await 1; log('b'); } f(); log('c');`: in what order?"
		},
		['a c b', 'a b c', 'c a b', 'b a c'],
		0,
		{
			fr: '`await` rend la main même sur une non-promesse : `b` attend la microtâche et `c` passe avant.',
			en: '`await` yields even on a non-promise: `b` waits for the microtask and `c` runs first.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`await Promise.race([1, new Promise((r) => setTimeout(r, 50))])` : que vaut le résultat ?',
			en: '`await Promise.race([1, new Promise((r) => setTimeout(r, 50))])`: what is the result?'
		},
		['1', 'undefined', '50', 'TypeError'],
		0,
		{
			fr: '`race` traite une valeur non-promesse comme déjà résolue : elle gagne la course immédiatement.',
			en: '`race` treats a non-promise value as already settled: it wins the race immediately.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`Promise.allSettled` avec une promesse rejetée : que renvoie-t-elle ?',
			en: '`Promise.allSettled` with a rejected promise: what does it return?'
		},
		[
			{
				fr: 'une promesse résolue, avec un statut par entrée',
				en: 'a resolved promise, with one status per entry'
			},
			{ fr: 'une promesse rejetée, avec la même erreur', en: 'a rejected promise, with the same error' },
			{ fr: 'une promesse qui ne se règle jamais', en: 'a promise that never settles' },
			{ fr: 'la valeur `undefined`', en: 'the value `undefined`' }
		],
		0,
		{
			fr: '`allSettled` attend tout le monde et ne rejette jamais ; `all`, lui, rejette au premier échec.',
			en: '`allSettled` waits for everyone and never rejects; `all` rejects on the first failure.'
		}
	),
	q(
		'moyen',
		{
			fr: "`const p = Promise.resolve(1); const q = p.then(() => { throw new Error('x'); });` : que vaut `await p` ?",
			en: "`const p = Promise.resolve(1); const q = p.then(() => { throw new Error('x'); });`: what is `await p`?"
		},
		['1', '2', 'undefined', 'TypeError'],
		0,
		{
			fr: '`then` rend une promesse neuve : le `throw` rejette `q` et laisse `p` résolue avec 1.',
			en: '`then` returns a fresh promise: the `throw` rejects `q` and leaves `p` fulfilled with 1.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`const p = Promise.resolve(1); p.then((v) => v + 1).then((v) => log(v)); p.then((v) => log(v));` : qu’affiche-t-on ?',
			en: '`const p = Promise.resolve(1); p.then((v) => v + 1).then((v) => log(v)); p.then((v) => log(v));`: what is logged?'
		},
		[
			{ fr: '1 puis 2', en: '1 then 2' },
			{ fr: '2 puis 1', en: '2 then 1' },
			{ fr: '2 puis 2', en: '2 then 2' },
			{ fr: '1 puis 1', en: '1 then 1' }
		],
		0,
		{
			fr: 'Chaque `then` rend une promesse neuve : le deuxième maillon attend, et le `then` de la seconde chaîne passe avant lui.',
			en: 'Each `then` returns a fresh promise: the second link waits, and the second chain’s `then` runs before it.'
		}
	),
	q(
		'moyen',
		{
			fr: "Dans une fonction `async`, `try { return inner(); } catch { return 'caught'; }` avec `inner` qui rejette : que renvoie l’appel ?",
			en: "In an `async` function, `try { return inner(); } catch { return 'caught'; }` with `inner` rejecting: what does the call return?"
		},
		[
			{ fr: 'une promesse rejetée', en: 'a rejected promise' },
			{ fr: "la chaîne `'caught'`", en: "the string `'caught'`" },
			{ fr: 'la valeur `undefined`', en: 'the value `undefined`' },
			{ fr: 'une promesse qui ne se règle jamais', en: 'a promise that never settles' }
		],
		0,
		{
			fr: '`return inner()` rend la promesse sans l’attendre : le `catch` ne voit rien et le rejet remonte à l’appelant.',
			en: '`return inner()` returns the promise without awaiting it: the `catch` sees nothing and the rejection reaches the caller.'
		}
	),
	q(
		'moyen',
		{
			fr: "Même `try`, mais `return await inner();` avec `inner` qui rejette : que renvoie l’appel ?",
			en: 'Same `try`, but `return await inner();` with `inner` rejecting: what does the call return?'
		},
		[
			{ fr: "la chaîne `'caught'`", en: "the string `'caught'`" },
			{ fr: 'une promesse rejetée', en: 'a rejected promise' },
			{ fr: 'la valeur `undefined`', en: 'the value `undefined`' },
			{ fr: 'une promesse qui ne se règle jamais', en: 'a promise that never settles' }
		],
		0,
		{
			fr: '`await` ramène le rejet dans le `try` : le `catch` s’exécute et sa valeur devient le résultat.',
			en: '`await` brings the rejection back into the `try`: the `catch` runs and its value becomes the result.'
		}
	),
	q(
		'moyen',
		{
			fr: '`p.then(() => { Promise.resolve(2); }).then((v) => log(v))` avec `p` résolue : qu’affiche-t-on ?',
			en: '`p.then(() => { Promise.resolve(2); }).then((v) => log(v))` with `p` fulfilled: what is logged?'
		},
		['undefined', '2', '1', 'NaN'],
		0,
		{
			fr: 'Sans `return`, le callback rend `undefined` : la promesse suivante reçoit `undefined`, pas `2`.',
			en: 'Without `return`, the callback yields `undefined`: the next promise receives `undefined`, not `2`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`async function f() { return { then(r) { r(42); } }; }` : que vaut `await f()` ?',
			en: '`async function f() { return { then(r) { r(42); } }; }`: what is `await f()`?'
		},
		['42', 'undefined', 'TypeError', '{ then(r) { r(42); } }'],
		0,
		{
			fr: 'Une fonction `async` adopte un thenable : `await` appelle son `then` et rend la valeur qu’il fournit.',
			en: 'An `async` function adopts a thenable: `await` calls its `then` and yields the value it provides.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`await Promise.race([])` : que se passe-t-il ?',
			en: '`await Promise.race([])`: what happens?'
		},
		[
			{ fr: 'la promesse reste en attente pour toujours', en: 'the promise stays pending forever' },
			{ fr: 'elle se résout avec `undefined`', en: 'it resolves with `undefined`' },
			{ fr: 'elle se résout avec `[]`', en: 'it resolves with `[]`' },
			{ fr: 'elle rejette avec une `TypeError`', en: 'it rejects with a `TypeError`' }
		],
		0,
		{
			fr: '`race` suit le premier règlement : sur un tableau vide il n’y en a aucun, la promesse ne se règle jamais.',
			en: '`race` follows the first settlement: with an empty array there is none, so the promise never settles.'
		}
	)
];
