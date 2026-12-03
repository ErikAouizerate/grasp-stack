import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Une classe étend `Error` sans rien ajouter : `class HttpError extends Error {}`. Que vaut `new HttpError("404").name` ?',
			en: 'A class extends `Error` without adding anything: `class HttpError extends Error {}`. What is `new HttpError("404").name`?'
		},
		['Error', 'HttpError', '404', 'undefined'],
		0,
		{
			fr: '`name` vient du prototype d’`Error` et vaut `Error` : une sous-classe doit l’écrire elle-même (`this.name = "HttpError"`) pour se nommer.',
			en: '`name` comes from `Error.prototype` and reads `Error`: a subclass has to write it itself (`this.name = "HttpError"`) to be named.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que rend `Object.keys(new Error("x"))` ?',
			en: 'What does `Object.keys(new Error("x"))` return?'
		},
		['[]', '["message"]', '["stack", "message"]', '["name", "message"]'],
		0,
		{
			fr: '`message` et `stack` sont des propriétés propres mais non énumérables : `Object.keys` et `JSON.stringify` les ignorent, d’où le `{}` d’une erreur sérialisée.',
			en: '`message` and `stack` are own but non-enumerable: `Object.keys` and `JSON.stringify` skip them, hence the `{}` of a serialised error.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`await readFile("/nope/missing.txt")` rejette. Que vaut `error.code` ?',
			en: '`await readFile("/nope/missing.txt")` rejects. What is `error.code`?'
		},
		['ENOENT', 'ERR_FILE_NOT_FOUND', 'ENOTFOUND', 'undefined'],
		0,
		{
			fr: 'Le système de fichiers répond en codes POSIX (`ENOENT`, `EACCES`, `EISDIR`), alors que les erreurs d’argument et d’API portent un code `ERR_*`.',
			en: 'The filesystem answers in POSIX codes (`ENOENT`, `EACCES`, `EISDIR`), while argument and API errors carry an `ERR_*` code.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`JSON.parse("{")` lève une erreur. Laquelle ?',
			en: '`JSON.parse("{")` throws. Which one?'
		},
		['SyntaxError', 'TypeError', 'Error', 'RangeError'],
		0,
		{
			fr: 'Un JSON mal formé est une `SyntaxError` : un `catch` qui ne teste que `TypeError` la laisse passer.',
			en: 'Malformed JSON is a `SyntaxError`: a `catch` that only tests `TypeError` lets it through.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que rend `String(new Error("x"))` ?',
			en: 'What does `String(new Error("x"))` return?'
		},
		['Error: x', 'x', 'Error', '[object Object]'],
		0,
		{
			fr: '`Error.prototype.toString` concatène `name` et `message` ; `console.log` va plus loin et imprime aussi la pile.',
			en: '`Error.prototype.toString` joins `name` and `message`; `console.log` goes further and prints the stack too.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`save` est `async` et rejette. Que fait ce bloc ?\n\n```js\ntry {\n  save();\n} catch {\n  console.log("recovered");\n}\n```',
			en: '`save` is `async` and rejects. What does this block do?\n\n```js\ntry {\n  save();\n} catch {\n  console.log("recovered");\n}\n```'
		},
		[
			{
				fr: '`recovered` ne s’affiche jamais : le rejet devient non géré et termine Node avec le code 1',
				en: '`recovered` never prints: the rejection becomes unhandled and ends Node with code 1'
			},
			{
				fr: '`catch` attrape le rejet et affiche `recovered`',
				en: '`catch` catches the rejection and prints `recovered`'
			},
			{ fr: 'Le rejet est ignoré sans bruit', en: 'The rejection is ignored silently' },
			{
				fr: '`save()` rejette de façon synchrone, donc `catch` l’attrape',
				en: '`save()` rejects synchronously, so `catch` catches it'
			}
		],
		0,
		{
			fr: 'Sans `await`, aucune exception n’est levée dans le `try` : le rejet non géré tue le processus, `--unhandled-rejections=throw` étant le défaut.',
			en: 'Without `await` no exception is raised inside the `try`: the unhandled rejection kills the process, `--unhandled-rejections=throw` being the default.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que rend cet appel ?\n\n```js\nfunction read() {\n  try {\n    throw new Error("disk");\n  } finally {\n    return "ok";\n  }\n}\nread();\n```',
			en: 'What does this call return?\n\n```js\nfunction read() {\n  try {\n    throw new Error("disk");\n  } finally {\n    return "ok";\n  }\n}\nread();\n```'
		},
		[
			{
				fr: '`ok` : l’erreur en vol est abandonnée',
				en: '`ok`: the in-flight error is discarded'
			},
			{ fr: 'Elle lève `Error: disk`', en: 'It throws `Error: disk`' },
			{
				fr: '`undefined`, puis l’erreur remonte',
				en: '`undefined`, then the error propagates'
			},
			{ fr: '`ok`, puis l’erreur remonte', en: '`ok`, then the error propagates' }
		],
		0,
		{
			fr: 'Un `return` dans un `finally` termine la fonction et jette l’exception en attente : rien ne la signale à l’appelant.',
			en: 'A `return` inside `finally` ends the function and throws the pending exception away: nothing signals it to the caller.'
		}
	),
	q(
		'moyen',
		{
			fr: '`new TimeoutError("too slow")` avec ce constructeur : que se passe-t-il ?\n\n```js\nclass TimeoutError extends Error {\n  constructor(message) {\n    this.message = message;\n    super(message);\n  }\n}\n```',
			en: '`new TimeoutError("too slow")` with this constructor: what happens?\n\n```js\nclass TimeoutError extends Error {\n  constructor(message) {\n    this.message = message;\n    super(message);\n  }\n}\n```'
		},
		['ReferenceError', 'TypeError', 'SyntaxError', 'TimeoutError: too slow'],
		0,
		{
			fr: '`this` n’existe pas avant `super()` dans une classe dérivée : V8 lève `ReferenceError: Must call super constructor … before accessing "this"`.',
			en: '`this` does not exist before `super()` in a derived class: V8 throws `ReferenceError: Must call super constructor … before accessing "this"`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`await readFile(1)` rejette. Avec quelle erreur ?',
			en: '`await readFile(1)` rejects. With which error?'
		},
		[
			{
				fr: 'Une `TypeError` dont `code` vaut `ERR_INVALID_ARG_TYPE`',
				en: 'A `TypeError` whose `code` is `ERR_INVALID_ARG_TYPE`'
			},
			{ fr: 'Une `Error` dont `code` vaut `EINVAL`', en: 'An `Error` whose `code` is `EINVAL`' },
			{ fr: 'Une `TypeError` sans `code`', en: 'A `TypeError` without a `code`' },
			{ fr: 'Un `RangeError: ERR_OUT_OF_RANGE`', en: 'A `RangeError: ERR_OUT_OF_RANGE`' }
		],
		0,
		{
			fr: 'Un descripteur au lieu d’un chemin est une erreur de type d’argument : `TypeError`, code `ERR_INVALID_ARG_TYPE`, et ce `code` dit quoi corriger.',
			en: 'A descriptor instead of a path is an argument-type error: `TypeError`, code `ERR_INVALID_ARG_TYPE`, and that `code` says what to fix.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que perd l’appelant ?\n\n```js\ntry {\n  await readFile("/app/config.json");\n} catch {\n  throw new Error("could not load config");\n}\n```',
			en: 'What does the caller lose?\n\n```js\ntry {\n  await readFile("/app/config.json");\n} catch {\n  throw new Error("could not load config");\n}\n```'
		},
		[
			{
				fr: 'L’erreur d’origine : il ne reste qu’un message neuf et une pile neuve',
				en: 'The original error: only a fresh message and a fresh stack remain'
			},
			{
				fr: 'Rien : Node attache l’erreur d’origine en `cause`',
				en: 'Nothing: Node attaches the original error as `cause`'
			},
			{
				fr: 'Le nouveau message, écrasé par celui d’origine',
				en: 'The new message, overwritten by the original one'
			},
			{
				fr: '`error.code`, recopié sur la nouvelle erreur',
				en: '`error.code`, copied onto the new error'
			}
		],
		0,
		{
			fr: 'Un `throw` neuf repart d’une pile neuve ; seul `new Error(msg, { cause: error })` garde l’origine attachée.',
			en: 'A fresh `throw` starts a fresh stack; only `new Error(msg, { cause: error })` keeps the origin attached.'
		}
	),
	q(
		'difficile',
		{
			fr: '`await load()` : que se passe-t-il ?\n\n```js\nasync function load() {\n  try {\n    return Promise.reject(new Error("boom"));\n  } catch {\n    return "caught";\n  }\n}\n```',
			en: '`await load()`: what happens?\n\n```js\nasync function load() {\n  try {\n    return Promise.reject(new Error("boom"));\n  } catch {\n    return "caught";\n  }\n}\n```'
		},
		[
			{
				fr: 'Elle rejette : le `catch` ne voit jamais la promesse rendue',
				en: 'It rejects: the `catch` never sees the returned promise'
			},
			{ fr: 'Elle rend `caught`', en: 'It returns `caught`' },
			{ fr: 'Elle rend `boom`', en: 'It returns `boom`' },
			{
				fr: 'Une `SyntaxError` : `return` et `catch` ne cohabitent pas',
				en: 'A `SyntaxError`: `return` and `catch` cannot coexist'
			}
		],
		0,
		{
			fr: 'Un `return` sans `await` sort du `try` avant le rejet : écrire `return await Promise.reject(…)` est ce qui fait entrer le `catch`.',
			en: 'A `return` without `await` leaves the `try` before the rejection: writing `return await Promise.reject(…)` is what makes the `catch` run.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Que contient `error.stack` ?\n\n```js\nasync function inner() {\n  throw new Error("boom");\n}\nasync function outer() {\n  await inner();\n}\nawait outer().catch((error) => console.log(error.stack));\n```',
			en: 'What does `error.stack` contain?\n\n```js\nasync function inner() {\n  throw new Error("boom");\n}\nasync function outer() {\n  await inner();\n}\nawait outer().catch((error) => console.log(error.stack));\n```'
		},
		[
			{
				fr: 'Les frames d’`inner`, puis celle d’`outer`',
				en: 'The frames of `inner`, then the one of `outer`'
			},
			{
				fr: 'La frame d’`inner` seulement : le `await` coupe la pile',
				en: 'Only the frame of `inner`: the `await` cuts the stack'
			},
			{
				fr: 'Aucune frame : une erreur après un `await` perd sa pile',
				en: 'No frame at all: an error after an `await` loses its stack'
			},
			{ fr: 'La frame du `catch` seulement', en: 'Only the frame of the `catch`' }
		],
		0,
		{
			fr: 'V8 garde la pile asynchrone : la frame d’`outer` reste attachée à l’erreur levée dans `inner`, par-dessus le `await`.',
			en: 'V8 keeps the async stack: the frame of `outer` stays attached to the error raised in `inner`, across the `await`.'
		}
	)
];
