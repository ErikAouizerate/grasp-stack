import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Toujours une promesse', en: 'Always a promise' },
		signature: 'function returnsPromise(fn) {',
		prompt: {
			fr: 'Renvoie `true` si appeler `fn` rend une promesse.',
			en: 'Return `true` if calling `fn` yields a promise.'
		},
		examples: [
			['returnsPromise(async () => 1)', 'true'],
			['returnsPromise(() => 1)', 'false']
		],
		solution: 'return fn() instanceof Promise;',
		hints: [
			{
				fr: 'Une fonction `async` rend une promesse : le résultat de l’appel n’est pas la valeur retournée.',
				en: 'An `async` function returns a promise: the call result is not the returned value.'
			},
			{
				fr: 'Un `instanceof Promise` sur ce que rend l’appel suffit, sans attendre.',
				en: 'An `instanceof Promise` on what the call yields is enough, with no waiting.'
			}
		],
		why: {
			fr: '`async` enveloppe la valeur de retour dans une promesse : `instanceof Promise` le vérifie sans attendre.',
			en: '`async` wraps the return value in a promise: `instanceof Promise` checks it without waiting.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Nom du constructeur', en: 'Constructor name' },
		signature: 'function isAsync(fn) {',
		prompt: {
			fr: 'Renvoie `true` si `fn` a été déclarée avec `async`.',
			en: 'Return `true` if `fn` was declared with `async`.'
		},
		examples: [
			['isAsync(async () => 1)', 'true'],
			['isAsync(() => 1)', 'false']
		],
		solution: "return fn.constructor.name === 'AsyncFunction';",
		hints: [
			{
				fr: 'Le nom de la fonction ne dit rien : `async` change le type de l’objet, pas son étiquette.',
				en: 'The function name says nothing: `async` changes the type of the object, not its label.'
			},
			{
				fr: 'Regarde `fn.constructor.name` : `"AsyncFunction"` pour une fonction `async`, `"Function"` sinon.',
				en: 'Read `fn.constructor.name`: `"AsyncFunction"` for an `async` function, `"Function"` otherwise.'
			}
		],
		why: {
			fr: 'Une fonction `async` est une `AsyncFunction`, pas une `Function` : c’est son constructeur qui le dit, pas son nom.',
			en: 'An `async` function is an `AsyncFunction`, not a `Function`: its constructor says so, not its name.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Promise.resolve et identité', en: 'Promise.resolve and identity' },
		signature: 'function samePromise(p) {',
		prompt: {
			fr: 'Renvoie `true` si `Promise.resolve` rend `p` elle-même.',
			en: 'Return `true` if `Promise.resolve` returns `p` itself.'
		},
		examples: [
			['samePromise(Promise.resolve(1))', 'true'],
			['samePromise({ then(resolve) { resolve(1); } })', 'false']
		],
		solution: 'return Promise.resolve(p) === p;',
		hints: [
			{
				fr: 'Un objet qui se comporte comme une promesse n’en est pas une : l’identité ne vaut que pour la vraie.',
				en: 'An object behaving like a promise is not one: identity holds only for the real thing.'
			},
			{
				fr: '`Promise.resolve` rend la même référence pour une vraie promesse : compare par `===`.',
				en: '`Promise.resolve` returns the same reference for a real promise: compare with `===`.'
			}
		],
		why: {
			fr: '`Promise.resolve` rend une promesse native telle quelle, mais enveloppe un simple thenable : l’identité ne vaut que pour une vraie promesse.',
			en: '`Promise.resolve` returns a native promise as is, but wraps a plain thenable: identity only holds for a real promise.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Démarrage synchrone', en: 'Synchronous start' },
		signature: 'function startsSync(fn) {',
		prompt: {
			fr: 'Passe un tableau à `fn`, puis renvoie ce que `fn` y a écrit avant son premier `await`.',
			en: 'Pass an array to `fn`, then return what `fn` wrote into it before its first `await`.'
		},
		examples: [
			["startsSync((seen) => { seen.push('a'); })", '["a"]'],
			["startsSync(async (seen) => { await null; seen.push('a'); })", '[]']
		],
		solution: 'const seen = []; fn(seen);\nreturn seen;',
		hints: [
			{
				fr: 'Ce qui est écrit après un `await` n’est pas encore là quand l’appel rend la main.',
				en: 'What is written after an `await` is not there yet when the call hands back control.'
			},
			{
				fr: 'Aucun `await` côté appelant : l’appel seul, puis le tableau en l’état.',
				en: 'No `await` on the caller side: the call alone, then the array as it stands.'
			}
		],
		why: {
			fr: 'Le corps d’une fonction `async` s’exécute en synchrone jusqu’au premier `await` : ce qui est écrit après n’est pas encore là.',
			en: 'An `async` function’s body runs synchronously until the first `await`: what is written after it is not there yet.'
		}
	})
];
