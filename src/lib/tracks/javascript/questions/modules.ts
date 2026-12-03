import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Deux modules importent `state.mjs`. Combien de fois le corps de `state.mjs` s’exécute-t-il ?',
			en: 'Two modules import `state.mjs`. How many times does the body of `state.mjs` run?'
		},
		[
			{
				fr: 'une fois : le module est évalué puis gardé en cache',
				en: 'once: the module is evaluated, then cached'
			},
			{
				fr: 'une fois par module qui l’importe',
				en: 'once per module that imports it'
			},
			{ fr: 'deux fois, une par `import`', en: 'twice, once per `import`' },
			{
				fr: 'jamais : `import` ne fait que déclarer',
				en: 'never: `import` only declares'
			}
		],
		0,
		{
			fr: 'Le corps s’exécute à la première évaluation et le graphe retient cet enregistrement : les imports suivants reçoivent le même objet namespace.',
			en: 'The body runs on the first evaluation and the module graph keeps that record: later imports receive the same namespace object.'
		}
	),
	q(
		'facile',
		{
			fr: '`main.mjs` affiche `start`, puis déclare `import "./setup.mjs";` dont le corps affiche `setup`. Dans quel ordre les deux affichages sortent-ils ?',
			en: '`main.mjs` logs `start`, then declares `import "./setup.mjs";` whose body logs `setup`. In what order do the two lines appear?'
		},
		[
			{
				fr: '`setup` puis `start` : les `import` sont hissés en tête',
				en: '`setup` then `start`: imports are hoisted to the top'
			},
			{
				fr: '`start` puis `setup` : l’ordre du fichier est respecté',
				en: '`start` then `setup`: the file order is respected'
			},
			{
				fr: '`start` seul : l’affichage de `setup` est perdu',
				en: '`start` only: the `setup` output is lost'
			},
			{
				fr: 'une `SyntaxError` : `import` doit être la première ligne',
				en: 'a `SyntaxError`: `import` must be the first line'
			}
		],
		0,
		{
			fr: 'Les déclarations `import` sont hissées et le module importé est évalué avant le reste du code, même écrit plus bas.',
			en: '`import` declarations are hoisted and the imported module is evaluated before the rest of the code, even when written lower down.'
		}
	),
	q(
		'facile',
		{
			fr: 'Dans un module ESM, que renvoie `__dirname` ?',
			en: 'In an ES module, what does `__dirname` return?'
		},
		[
			{
				fr: 'une `ReferenceError` : `__dirname` n’existe qu’en CommonJS',
				en: 'a `ReferenceError`: `__dirname` exists only in CommonJS'
			},
			{ fr: 'le dossier du fichier', en: 'the file’s directory' },
			{ fr: '`undefined`, sans erreur', en: '`undefined`, with no error' },
			{ fr: 'le chemin de `package.json`', en: 'the path of `package.json`' }
		],
		0,
		{
			fr: '`__dirname` est injecté par le wrapper CommonJS ; en ESM, il faut `import.meta.dirname`, sinon la variable n’existe pas du tout.',
			en: '`__dirname` is injected by the CommonJS wrapper; in ESM you need `import.meta.dirname`, otherwise the variable does not exist at all.'
		}
	),
	q(
		'facile',
		{
			fr: '`import("./absent.mjs")` dans un `try`/`catch`, sans `await`, et le fichier n’existe pas. Que fait le `try` ?',
			en: '`import("./missing.mjs")` inside a `try`/`catch`, with no `await`, and the file does not exist. What does the `try` do?'
		},
		[
			{
				fr: 'il ne lève rien : le `catch` est sauté, le rejet arrive plus tard',
				en: 'it throws nothing: the `catch` is skipped and the rejection arrives later'
			},
			{
				fr: 'il lève une erreur, attrapée par le `catch`',
				en: 'it throws, and the `catch` catches it'
			},
			{ fr: 'il renvoie `undefined`', en: 'it returns `undefined`' },
			{
				fr: 'il lève une `SyntaxError` à l’analyse du fichier',
				en: 'it throws a `SyntaxError` while parsing the file'
			}
		],
		0,
		{
			fr: '`import()` renvoie une promesse : l’échec est un rejet, jamais une exception synchrone, donc `try`/`catch` ne le voit pas.',
			en: '`import()` returns a promise: a failure is a rejection, never a synchronous exception, so `try`/`catch` never sees it.'
		}
	),
	q(
		'facile',
		{
			fr: '`main.cjs` fait `const lib = require("./answer.mjs")`, et `answer.mjs` fait `export default 42`. Que vaut `lib.default` ?',
			en: '`main.cjs` runs `const lib = require("./answer.mjs")`, and `answer.mjs` does `export default 42`. What is `lib.default`?'
		},
		['42', 'undefined', 'TypeError', '{ default: 42 }'],
		0,
		{
			fr: '`require` d’un module ESM rend son objet namespace : `export default 42` devient la clé `default` de cet objet.',
			en: '`require` of an ES module returns its namespace object: `export default 42` becomes the `default` key of that object.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`counter.mjs` exporte `let count = 0` et une fonction `inc` qui l’incrémente. `main.mjs` fait `import { count, inc }`, appelle `inc()`, puis lit `count`. Que vaut cette lecture ?',
			en: '`counter.mjs` exports `let count = 0` and an `inc` function that increments it. `main.mjs` does `import { count, inc }`, calls `inc()`, then reads `count`. What does that read give?'
		},
		['1', '0', 'undefined', 'TypeError'],
		0,
		{
			fr: 'Un import lit le binding du module exportateur, pas une copie : la valeur courante est 1 après l’appel.',
			en: 'An import reads the exporting module’s binding, not a copy: the current value is 1 after the call.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Un module ESM écrit `import { count } from "./counter.mjs";` puis `count = 5;`. Que se passe-t-il ?',
			en: 'An ES module writes `import { count } from "./counter.mjs";` then `count = 5;`. What happens?'
		},
		[
			{
				fr: 'une `TypeError` : un binding importé est en lecture seule',
				en: 'a `TypeError`: an imported binding is read-only'
			},
			{
				fr: 'le module exportateur reçoit 5',
				en: 'the exporting module receives 5'
			},
			{
				fr: 'une `SyntaxError` à l’analyse',
				en: 'a `SyntaxError` while parsing'
			},
			{
				fr: '`count` local passe à 5, l’export ne bouge pas',
				en: 'the local `count` becomes 5, the export does not move'
			}
		],
		0,
		{
			fr: 'Importeur et exportateur partagent le même binding, en lecture seule côté importeur : seule une fonction exportée peut le faire changer.',
			en: 'Importer and exporter share the same binding, read-only on the importer side: only an exported function can change it.'
		}
	),
	q(
		'moyen',
		{
			fr: '`barrel.mjs` contient `export * from "./a.mjs";`, et `a.mjs` exporte `default` plus `b`. Après `import * as all from "./barrel.mjs"`, que vaut `Object.keys(all)` ?',
			en: '`barrel.mjs` holds `export * from "./a.mjs";`, and `a.mjs` exports `default` plus `b`. After `import * as all from "./barrel.mjs"`, what is `Object.keys(all)`?'
		},
		["['b']", "['default', 'b']", "['default']", '[]'],
		0,
		{
			fr: '`export *` ne reprend que les exports nommés : `default` ne passe que par `export { default } from`.',
			en: '`export *` re-exports named exports only: `default` only travels through `export { default } from`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`lib.mjs` contient `export default function greet() {}`. `main.mjs` écrit `import { greet } from "./lib.mjs";`. Que se passe-t-il ?',
			en: '`lib.mjs` holds `export default function greet() {}`. `main.mjs` writes `import { greet } from "./lib.mjs";`. What happens?'
		},
		[
			{
				fr: 'une `SyntaxError` : le binding s’appelle `default`, pas `greet`',
				en: 'a `SyntaxError`: the binding is named `default`, not `greet`'
			},
			{
				fr: 'ça marche : le nom de la fonction est exporté',
				en: 'it works: the function name is exported'
			},
			{ fr: '`greet` vaut `undefined`', en: '`greet` is `undefined`' },
			{ fr: 'une `TypeError` au premier appel', en: 'a `TypeError` on the first call' }
		],
		0,
		{
			fr: '`export default function greet` crée un binding nommé `default` : `import greet` le récupère, `import { greet }` cherche un export nommé qui n’existe pas.',
			en: '`export default function greet` creates a binding named `default`: `import greet` picks it up, `import { greet }` looks for a named export that does not exist.'
		}
	),
	q(
		'moyen',
		{
			fr: '`lib.cjs` contient `module.exports = { name: "tool" };`. `main.mjs` fait `import lib from "./lib.cjs";`. Que vaut `lib.name` ?',
			en: '`lib.cjs` holds `module.exports = { name: "tool" };`. `main.mjs` runs `import lib from "./lib.cjs";`. What is `lib.name`?'
		},
		["'tool'", 'undefined', "'default'", 'TypeError'],
		0,
		{
			fr: 'Vu d’ESM, un module CommonJS s’importe par défaut : `lib` reçoit la valeur exacte de `module.exports`, sans enveloppe.',
			en: 'From ESM, a CommonJS module is imported by default: `lib` gets the exact `module.exports` value, with no wrapper.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`main.cjs` contient `await boot();` au niveau supérieur. Que fait Node au chargement ?',
			en: '`main.cjs` holds `await boot();` at the top level. What does Node do when loading it?'
		},
		[
			{
				fr: 'une `SyntaxError` : `await` de haut niveau n’existe qu’en ESM',
				en: 'a `SyntaxError`: top-level `await` exists only in ESM'
			},
			{
				fr: 'il attend `boot()` puis continue',
				en: 'it waits for `boot()` then carries on'
			},
			{
				fr: 'il avertit et saute la ligne',
				en: 'it warns and skips the line'
			},
			{
				fr: 'il renvoie une promesse que personne n’attend',
				en: 'it returns a promise nobody awaits'
			}
		],
		0,
		{
			fr: '`await` de haut niveau est une syntaxe de module ESM : un `.cjs`, ou un `.js` sous `type: "commonjs"`, est refusé au lieu d’être exécuté.',
			en: 'Top-level `await` is ESM module syntax: a `.cjs` file, or a `.js` under `type: "commonjs"`, is rejected instead of being run.'
		}
	),
	q(
		'difficile',
		{
			fr: '`const ns = await import("./counter.mjs");` — que vaut `Object.isFrozen(ns)` ?',
			en: '`const ns = await import("./counter.mjs");` — what is `Object.isFrozen(ns)`?'
		},
		['false', 'true', 'TypeError', 'undefined'],
		0,
		{
			fr: 'Le namespace est non-extensible et refuse toute écriture, mais ses descripteurs annoncent `writable: true` pour rester vivants : `isFrozen` répond `false`.',
			en: 'The namespace is non-extensible and refuses every write, yet its descriptors report `writable: true` to stay live: `isFrozen` answers `false`.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`a.mjs` importe `b` depuis `b.mjs`, qui importe `a` depuis `a.mjs` et le lit dans son corps. Que donne l’exécution ?',
			en: '`a.mjs` imports `b` from `b.mjs`, which imports `a` from `a.mjs` and reads it in its body. How does the run end?'
		},
		['ReferenceError', 'undefined', 'TypeError', 'SyntaxError'],
		0,
		{
			fr: 'Un import circulaire est permis, mais un binding n’est initialisé qu’à l’exécution de son `export` : lu trop tôt il est en TDZ et lève `ReferenceError`, pas `undefined`.',
			en: 'A circular import is allowed, but a binding is only initialised when its `export` runs: read too early it sits in the TDZ and throws `ReferenceError`, not `undefined`.'
		},
		{ mono: true }
	)
];
