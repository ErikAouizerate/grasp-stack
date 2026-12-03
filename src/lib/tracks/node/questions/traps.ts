import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Qu’affiche `console.log(new Error("boom"))` ?',
			en: 'What does `console.log(new Error("boom"))` print?'
		},
		[
			{ fr: '`Error: boom` puis les frames de la pile', en: '`Error: boom` then the stack frames' },
			{ fr: '`{}`', en: '`{}`' },
			{ fr: '`boom`', en: '`boom`' },
			{ fr: '`[object Error]`', en: '`[object Error]' }
		],
		0,
		{
			fr: '`console.log` passe par `util.inspect`, qui imprime la pile d’une `Error` ; `JSON.stringify` la réduit à `{}`.',
			en: '`console.log` goes through `util.inspect`, which prints the stack of an `Error`; `JSON.stringify` reduces it to `{}`.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que rend `forEach` ?\n\n```js\n[1, 2, 3].forEach(async (n) => {\n  await save(n);\n});\n```',
			en: 'What does `forEach` return?\n\n```js\n[1, 2, 3].forEach(async (n) => {\n  await save(n);\n});\n```'
		},
		[
			{
				fr: '`undefined` : rien n’attend les trois sauvegardes',
				en: '`undefined`: nothing waits for the three saves'
			},
			{
				fr: 'Une promesse résolue quand les trois sont finies',
				en: 'A promise resolved when all three are done'
			},
			{ fr: 'Un tableau des trois promesses', en: 'An array of the three promises' },
			{ fr: '`3`, le nombre d’appels', en: '`3`, the number of calls' }
		],
		0,
		{
			fr: '`forEach` ignore la valeur de retour du callback : il faut `for (const n of …) await` ou `Promise.all(items.map(…))`.',
			en: '`forEach` ignores the callback return value: it takes `for (const n of …) await` or `Promise.all(items.map(…))`.'
		}
	),
	q(
		'facile',
		{
			fr: '`existsSync("/tmp")` quand `/tmp` est un dossier existant : que rend-il ?',
			en: '`existsSync("/tmp")` when `/tmp` is an existing directory: what does it return?'
		},
		['true', 'false', 'EISDIR', 'undefined'],
		0,
		{
			fr: '`existsSync` répond « ce chemin existe », fichier ou dossier : c’est `statSync(path).isDirectory()` qui tranche.',
			en: '`existsSync` answers "this path exists", file or folder: `statSync(path).isDirectory()` is what tells them apart.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`console.log({ a: { b: { c: { d: 1 } } } })` : que voit-on à la place de `{ d: 1 }` ?',
			en: '`console.log({ a: { b: { c: { d: 1 } } } })`: what appears instead of `{ d: 1 }`?'
		},
		['[Object]', '{ d: 1 }', '[Object: null prototype]', 'undefined'],
		0,
		{
			fr: '`util.inspect` descend deux niveaux par défaut et écrit `[Object]` au-delà, sauf avec `{ depth: null }`.',
			en: '`util.inspect` descends two levels by default and writes `[Object]` beyond that, unless given `{ depth: null }`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`console.log(gros)` puis `process.exit(0)`, la sortie étant un pipe (`node app.js | tee log`) : que peut-il arriver ?',
			en: '`console.log(big)` then `process.exit(0)`, with the output going to a pipe (`node app.js | tee log`): what may happen?'
		},
		[
			{
				fr: 'La sortie est tronquée : `exit` ne vide pas le tampon d’un pipe',
				en: 'The output is truncated: `exit` does not flush a pipe buffer'
			},
			{
				fr: 'La sortie est complète : `exit` vide les tampons',
				en: 'The output is complete: `exit` flushes the buffers'
			},
			{
				fr: 'Rien ne s’affiche : `exit` annule l’écriture en cours',
				en: 'Nothing prints: `exit` cancels the pending write'
			},
			{
				fr: 'Node attend un délai de vidage avant de sortir',
				en: 'Node waits for a flush delay before exiting'
			}
		],
		0,
		{
			fr: 'Dans un pipe, `stdout` est asynchrone : `exit` coupe l’écriture en cours, là où `process.exitCode` la laisse finir.',
			en: 'In a pipe, `stdout` is asynchronous: `exit` cuts the pending write, where `process.exitCode` lets it finish.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que rend ce `console.log` ?\n\n```js\nconst p = Promise.resolve(1);\nconsole.log(`valeur : ${p}`);\n```',
			en: 'What does this `console.log` print?\n\n```js\nconst p = Promise.resolve(1);\nconsole.log(`valeur : ${p}`);\n```'
		},
		['valeur : [object Promise]', 'valeur : 1', 'valeur : Promise { 1 }', 'valeur : undefined'],
		0,
		{
			fr: 'Un gabarit convertit avec `toString` ; `console.log(p)` affiche `Promise { 1 }` parce qu’il inspecte, le gabarit non.',
			en: 'A template literal converts with `toString`; `console.log(p)` shows `Promise { 1 }` because it inspects, the template does not.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que lève ce code ?\n\n```js\nconst node = { name: "a" };\nnode.self = node;\nJSON.stringify(node);\n```',
			en: 'What does this code throw?\n\n```js\nconst node = { name: "a" };\nnode.self = node;\nJSON.stringify(node);\n```'
		},
		[
			'TypeError: Converting circular structure to JSON',
			'{"name":"a","self":"[Circular *1]"}',
			'{"name":"a"}',
			'RangeError: Maximum call stack size exceeded'
		],
		0,
		{
			fr: '`JSON.stringify` refuse un cycle avec une `TypeError` ; c’est `console.log` qui l’imprime en `[Circular *1]`.',
			en: '`JSON.stringify` refuses a cycle with a `TypeError`; `console.log` is what prints it as `[Circular *1]`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `d` ?\n\n```js\nconst { d } = await import("data:text/javascript,export const d = import.meta.dirname;");\n```',
			en: 'What is `d`?\n\n```js\nconst { d } = await import("data:text/javascript,export const d = import.meta.dirname;");\n```'
		},
		[
			{
				fr: '`undefined` : une URL `data:` n’a pas de dossier',
				en: '`undefined`: a `data:` URL has no folder'
			},
			{ fr: 'Le dossier du module appelant', en: 'The folder of the calling module' },
			{ fr: '`process.cwd()`', en: '`process.cwd()`' },
			{ fr: 'Une `TypeError` au chargement', en: 'A `TypeError` while loading' }
		],
		0,
		{
			fr: '`__dirname` n’existe pas en ESM : `import.meta.dirname` se calcule à partir de l’URL du module, et une `data:` URL n’a ni protocole `file:` ni chemin.',
			en: '`__dirname` does not exist in ESM: `import.meta.dirname` is computed from the module URL, and a `data:` URL has neither a `file:` protocol nor a path.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait Node ?\n\n```js\nprocess.on("exit", async () => {\n  await flush();\n});\n```',
			en: 'What does Node do?\n\n```js\nprocess.on("exit", async () => {\n  await flush();\n});\n```'
		},
		[
			{
				fr: 'Il appelle le handler sans attendre : seule la partie avant le premier `await` s’exécute',
				en: 'It calls the handler without waiting: only the part before the first `await` runs'
			},
			{
				fr: 'Il attend la fin de la promesse avant de sortir',
				en: 'It waits for the promise before exiting'
			},
			{
				fr: 'Il refuse un handler `async` par une `TypeError`',
				en: 'It refuses an `async` handler with a `TypeError`'
			},
			{
				fr: 'Il rappelle le handler jusqu’à ce qu’il soit synchrone',
				en: 'It calls the handler again until it is synchronous'
			}
		],
		0,
		{
			fr: 'À l’événement `exit`, la boucle d’événements ne tourne plus : une promesse ne peut plus avancer, seul le travail synchrone du handler compte.',
			en: 'On the `exit` event the event loop no longer runs: a promise cannot advance any more, only the synchronous work of the handler counts.'
		}
	),
	q(
		'moyen',
		{
			fr: '`/etc/passwd` est un fichier. Que rend `existsSync("/etc/passwd/x")` ?',
			en: '`/etc/passwd` is a file. What does `existsSync("/etc/passwd/x")` return?'
		},
		['false', 'true', 'ENOTDIR', 'undefined'],
		0,
		{
			fr: '`existsSync` transforme toute erreur en `false` : une absence et un `ENOTDIR` sont indistinguables, d’où le `try` autour de `readFile`.',
			en: '`existsSync` turns every error into `false`: a missing file and an `ENOTDIR` are indistinguishable, hence the `try` around `readFile`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`config.mjs` est un ESM sans top-level `await`. Que fait cet appel ?\n\n```js\nimport { createRequire } from "node:module";\nconst require = createRequire(import.meta.url);\nrequire("./config.mjs");\n```',
			en: '`config.mjs` is an ES module without top-level `await`. What does this call do?\n\n```js\nimport { createRequire } from "node:module";\nconst require = createRequire(import.meta.url);\nrequire("./config.mjs");\n```'
		},
		[
			{
				fr: 'Il charge le module et rend son objet namespace ; un top-level `await` lèverait `ERR_REQUIRE_ASYNC_MODULE`',
				en: 'It loads the module and returns its namespace object; a top-level `await` would raise `ERR_REQUIRE_ASYNC_MODULE`'
			},
			{
				fr: 'Il lève `ERR_REQUIRE_ESM` : `require` refuse l’ESM',
				en: 'It raises `ERR_REQUIRE_ESM`: `require` refuses ESM'
			},
			{ fr: 'Il rend uniquement l’export `default`', en: 'It returns the `default` export only' },
			{
				fr: 'Il rend une promesse vers l’objet namespace',
				en: 'It returns a promise of the namespace object'
			}
		],
		0,
		{
			fr: 'Depuis Node 22.12, `require()` charge un graphe ESM synchrone ; un module qui attend à son sommet n’est accessible que par `import()`.',
			en: 'Since Node 22.12, `require()` loads a synchronous ESM graph; a module that awaits at its top level is only reachable through `import()`.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Le même script écrit 200 000 octets puis appelle `process.exit(0)`. Où la sortie arrive-t-elle complète ?',
			en: 'The same script writes 200 000 bytes then calls `process.exit(0)`. Where does the output arrive complete?'
		},
		[
			{
				fr: 'Redirigée vers un fichier : sous Linux l’écriture y est synchrone',
				en: 'Redirected to a file: under Linux the write there is synchronous'
			},
			{
				fr: 'Dans un pipe : l’écriture y est synchrone',
				en: 'In a pipe: the write there is synchronous'
			},
			{
				fr: 'Partout : `exit` vide toujours le tampon',
				en: 'Everywhere: `exit` always flushes the buffer'
			},
			{
				fr: 'Nulle part : un gros tampon est perdu avec `exit`',
				en: 'Nowhere: a large buffer is lost with `exit`'
			}
		],
		0,
		{
			fr: 'Sous Linux, `stdout` est synchrone vers un fichier ou un terminal, asynchrone dans un pipe : d’où la troncature de `exit` derrière `| tee`.',
			en: 'Under Linux, `stdout` is synchronous to a file or a terminal, asynchronous in a pipe: hence the truncation of `exit` behind `| tee`.'
		}
	)
];
