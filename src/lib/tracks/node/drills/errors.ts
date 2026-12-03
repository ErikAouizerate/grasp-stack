import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Message d’un throw', en: 'Message of a throw' },
		signature: 'export function messageOf(thrown) {',
		prompt: {
			fr: 'Renvoie le message de ce qui a été jeté : `message` pour une `Error`, la valeur elle-même pour tout le reste.',
			en: 'Return the message of what was thrown: `message` for an `Error`, the value itself for anything else.'
		},
		examples: [
			["messageOf(new Error('boom'))", '"boom"'],
			["messageOf('nope')", '"nope"']
		],
		solution: 'return thrown instanceof Error ? thrown.message : String(thrown);',
		hints: [
			{
				fr: 'Un `throw` n’oblige à rien : le `catch` reçoit parfois une chaîne, un nombre, un objet sans `message`.',
				en: '`throw` promises nothing: the `catch` sometimes receives a string, a number, an object with no `message`.'
			},
			{
				fr: '`instanceof Error` sépare les deux mondes, `String()` rend l’autre lisible.',
				en: '`instanceof Error` splits the two worlds, `String()` makes the other one readable.'
			}
		],
		why: {
			fr: '`thrown.message` vaut `undefined` sur un non-`Error` : sans le garde `instanceof`, la fonction rendrait `undefined` au lieu de `nope`.',
			en: '`thrown.message` is `undefined` on a non-`Error`: without the `instanceof` guard the function would return `undefined` instead of `nope`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Code d’un refus', en: 'Code of a rejection' },
		signature: 'export async function codeOf(promise) {',
		setup: ["import { readFile } from 'node:fs/promises';"],
		prompt: {
			fr: 'Attends la promesse reçue et renvoie le `code` de son erreur, `UNKNOWN` quand elle échoue sans code, `OK` quand elle réussit.',
			en: 'Await the promise received and return the `code` of its error, `UNKNOWN` when it fails without a code, `OK` when it succeeds.'
		},
		examples: [
			["await codeOf(readFile('/nope/missing.txt'))", '"ENOENT"'],
			["await codeOf(Promise.reject(new Error('boom')))", '"UNKNOWN"'],
			['await codeOf(Promise.resolve(1))', '"OK"']
		],
		solution:
			"try {\n  await promise;\n  return 'OK';\n} catch (error) {\n  return error?.code ?? 'UNKNOWN';\n}",
		hints: [
			{
				fr: 'Un refus de promesse n’est pas une exception : il ne devient attrapable qu’une fois attendu dans le `try`.',
				en: 'A promise rejection is not an exception: it only becomes catchable once awaited inside the `try`.'
			},
			{
				fr: '`readFile` rejette une `Error` qui porte un `code` (`ENOENT`, `EACCES`…), et `??` couvre le cas de l’erreur sans code.',
				en: '`readFile` rejects an `Error` that carries a `code` (`ENOENT`, `EACCES`…) and `??` covers the error without one.'
			}
		],
		why: {
			fr: 'Le `await` dans le `try` transforme un rejet en exception attrapable ; les erreurs du système portent un `code`, celles qu’on lève soi-même non.',
			en: 'The `await` inside the `try` turns a rejection into a catchable exception; system errors carry a `code`, the ones you raise yourself do not.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Chaîne des causes', en: 'Cause chain' },
		signature: 'export function chain(error) {',
		prompt: {
			fr: 'Remonte les `cause` et renvoie les messages, du plus récent au plus ancien, en t’arrêtant à la première valeur qui n’est pas une `Error`.',
			en: 'Walk the `cause` links and return the messages, newest first, stopping at the first value that is not an `Error`.'
		},
		examples: [
			["chain(new Error('outer', { cause: new Error('inner') }))", '["outer","inner"]'],
			["chain(new Error('solo'))", '["solo"]'],
			["chain(new Error('wrapped', { cause: 'disk full' }))", '["wrapped"]']
		],
		solution:
			'const messages = [];\nlet current = error;\nwhile (current instanceof Error) {\n  messages.push(current.message);\n  current = current.cause;\n}\nreturn messages;',
		hints: [
			{
				fr: 'Chaque erreur ne connaît que sa cause directe : c’est une boucle, pas une descente récursive obligatoire.',
				en: 'Each error only knows its direct cause: this is a loop, not a mandatory recursive descent.'
			},
			{
				fr: 'L’option `{ cause }` de `Error` pose le lien, et `instanceof Error` arrête la remontée sur une cause qui n’en est pas une.',
				en: 'The `{ cause }` option of `Error` sets the link, and `instanceof Error` stops the walk on a cause that is not one.'
			}
		],
		why: {
			fr: '`{ cause }` accepte n’importe quelle valeur : sans le test `instanceof Error`, une cause textuelle ferait pousser un `undefined` dans la liste.',
			en: '`{ cause }` accepts any value: without the `instanceof Error` test, a textual cause would push an `undefined` into the list.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Relancer avec cause', en: 'Rethrow with cause' },
		signature: 'export async function rethrowWithCause(load) {',
		setup: ["import { readFile } from 'node:fs/promises';"],
		prompt: {
			fr: 'Appelle `load()` et renvoie sa valeur ; si elle rejette, relance une `Error` de message `load failed` dont la `cause` est l’erreur d’origine.',
			en: 'Call `load()` and return its value; if it rejects, throw a new `Error` with the message `load failed` whose `cause` is the original error.'
		},
		examples: [
			['await rethrowWithCause(async () => 42)', '42'],
			[
				"(await rethrowWithCause(() => readFile('/nope/missing.txt')).catch((error) => error)).message",
				'"load failed"'
			],
			[
				"(await rethrowWithCause(() => readFile('/nope/missing.txt')).catch((error) => error)).cause.code",
				'"ENOENT"'
			]
		],
		solution:
			"try {\n  return await load();\n} catch (error) {\n  throw new Error('load failed', { cause: error });\n}",
		hints: [
			{
				fr: 'Un `try` ne voit que ce qui est encore à l’intérieur quand le rejet arrive : demande-toi ce que la valeur rendue fait sortir du bloc.',
				en: 'A `try` only sees what is still inside it when the rejection lands: ask yourself what the returned value takes out of the block.'
			},
			{
				fr: '`return await`, puis l’option `{ cause }` de `Error` pour garder l’origine attachée au nouveau message.',
				en: '`return await`, then the `{ cause }` option of `Error` to keep the origin attached to the new message.'
			}
		],
		why: {
			fr: '`return await` reste dans le `try` le temps du rejet ; sans lui la promesse s’échappe et l’appelant reçoit l’erreur d’origine, sans le message attendu.',
			en: '`return await` stays inside the `try` while the rejection lands; without it the promise escapes and the caller gets the original error, without the expected message.'
		}
	})
];
