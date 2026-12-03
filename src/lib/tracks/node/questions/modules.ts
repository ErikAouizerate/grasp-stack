import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Un `package.json` porte `"type": "module"`. Que devient un fichier `.js` du dossier ?',
			en: 'A `package.json` carries `"type": "module"`. What does a `.js` file in that folder become?'
		},
		[
			{ fr: 'Un module ESM', en: 'An ES module' },
			{ fr: 'Un module CommonJS', en: 'A CommonJS module' },
			{ fr: 'Une erreur : il faut renommer en `.mjs`', en: 'An error: it must be renamed to `.mjs`' },
			{ fr: 'CommonJS, sauf si le fichier contient un `import`', en: 'CommonJS, unless the file contains an `import`' }
		],
		0,
		{
			fr: 'Le champ `type` fixe la lecture par défaut des `.js` ; `.mjs` reste ESM et `.cjs` reste CommonJS, quel que soit le champ.',
			en: 'The `type` field sets how `.js` is read by default; `.mjs` stays ESM and `.cjs` stays CommonJS whatever the field says.'
		}
	),
	q(
		'facile',
		{
			fr: 'Dans un fichier ESM, que vaut `require` ?',
			en: 'In an ES module, what is `require`?'
		},
		[
			'ReferenceError: require is not defined',
			{ fr: 'Le chargeur CommonJS', en: 'The CommonJS loader' },
			'undefined',
			{ fr: 'Une promesse vers le module', en: 'A promise of the module' }
		],
		0,
		{
			fr: '`require` est un paramètre injecté par le wrapper CommonJS : un module ESM n’en a pas, d’où `createRequire` pour le retrouver.',
			en: '`require` is a parameter injected by the CommonJS wrapper: an ES module has none, hence `createRequire` to get it back.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`m.js` ne contient que `export const x = 1;`. Que fait `import x from "./m.js";` ?',
			en: '`m.js` only contains `export const x = 1;`. What does `import x from "./m.js";` do?'
		},
		[
			{
				fr: 'Une `SyntaxError` au liage : pas d’export `default`',
				en: 'A `SyntaxError` at link time: no `default` export'
			},
			{ fr: '`x` vaut 1', en: '`x` is 1' },
			'undefined',
			{ fr: 'Une `TypeError` à la première lecture', en: 'A `TypeError` on the first read' }
		],
		0,
		{
			fr: 'Sans accolades on lie `default`, et le nom exporté ici est `x` : le nom du binding compte, pas celui de la variable importée.',
			en: 'No braces means binding `default`, and the exported name here is `x`: the exported name counts, not the imported one.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Dans un module ESM, qu’affiche `console.log(__dirname)` ?',
			en: 'In an ES module, what does `console.log(__dirname)` print?'
		},
		[
			'ReferenceError: __dirname is not defined',
			{ fr: 'Le dossier du fichier', en: 'The folder of the file' },
			'process.cwd()',
			'undefined'
		],
		0,
		{
			fr: '`__dirname` vient du wrapper CommonJS : en ESM c’est `import.meta.dirname`, et `import.meta.url` pour le fichier.',
			en: '`__dirname` comes from the CommonJS wrapper: in ESM it is `import.meta.dirname`, and `import.meta.url` for the file.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Quels exports `export * from "./m.js";` rejoue-t-il chez l’importateur ?',
			en: 'Which exports does `export * from "./m.js";` replay on the importer side?'
		},
		[
			{ fr: 'Les exports nommés, sans `default`', en: 'The named exports, without `default`' },
			{ fr: 'Tout, `default` compris', en: 'Everything, `default` included' },
			{ fr: '`default` seulement', en: '`default` only' },
			{ fr: 'Aucun : c’est une erreur de syntaxe hors d’un barrel', en: 'None: it is a syntax error outside a barrel' }
		],
		0,
		{
			fr: '`export *` laisse `default` derrière : pour le réexporter il faut `export { default } from …`.',
			en: '`export *` leaves `default` behind: re-exporting it takes `export { default } from …`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`m.js` exporte une constante et un fichier `main.js` l’importe. `main.js` fait `count = 1;` sur un `export let count`. Que se passe-t-il ?',
			en: 'A module exports `let count`; the importer runs `count = 1;`. What happens?'
		},
		[
			'TypeError: Assignment to constant variable.',
			{ fr: 'La valeur change pour tous les importateurs', en: 'The value changes for every importer' },
			{ fr: 'Une `SyntaxError` au liage', en: 'A `SyntaxError` at link time' },
			{ fr: 'Rien : l’import est une copie', en: 'Nothing: the import is a copy' }
		],
		0,
		{
			fr: 'Un import est un lien vivant en lecture seule : seul le module qui déclare la variable peut la réécrire.',
			en: 'An import is a live read-only link: only the module declaring the variable can rewrite it.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`setup.js` affiche `setup` à l’évaluation. Que fait ce fichier ?\n\n```js\nconsole.log("a");\nimport "./setup.js";\n```',
			en: '`setup.js` logs `setup` when evaluated. What does this file do?\n\n```js\nconsole.log("a");\nimport "./setup.js";\n```'
		},
		[
			{ fr: 'Affiche `setup` puis `a`', en: 'Logs `setup` then `a`' },
			{ fr: 'Affiche `a` puis `setup`', en: 'Logs `a` then `setup`' },
			{ fr: 'Affiche `a` seulement', en: 'Logs `a` only' },
			{ fr: 'Affiche `setup` seulement', en: 'Logs `setup` only' }
		],
		0,
		{
			fr: 'Les `import` sont hissés : le graphe est évalué avant la première instruction du corps, quelle que soit leur place dans le fichier.',
			en: '`import` declarations are hoisted: the graph is evaluated before the first statement of the body, wherever they sit in the file.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Un module CommonJS fait `module.exports = { b: 1 };`. Que fait `import { a } from "./m.cjs";` depuis un ESM ?',
			en: 'A CommonJS module does `module.exports = { b: 1 };`. What does `import { a } from "./m.cjs";` do from an ES module?'
		},
		[
			{
				fr: 'Une `SyntaxError` : pas d’export nommé `a`',
				en: 'A `SyntaxError`: no export named `a`'
			},
			{ fr: '`a` vaut `undefined`', en: '`a` is `undefined`' },
			{ fr: '`a` vaut 1', en: '`a` is 1' },
			{ fr: 'Une `TypeError` à l’exécution', en: 'A `TypeError` at runtime' }
		],
		0,
		{
			fr: 'Les exports nommés d’un module CommonJS sont devinés à la lecture statique : un nom absent de `module.exports` est une erreur de liage.',
			en: 'Named exports of a CommonJS module are detected statically: a name absent from `module.exports` is a link-time error.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Deux modules ESM s’importent en cercle ; l’un lit un `const` de l’autre avant sa déclaration. Que vaut la lecture ?',
			en: 'Two ES modules import each other in a circle; one reads a `const` of the other before it is declared. What is the read?'
		},
		[
			'ReferenceError: Cannot access it before initialization',
			'undefined',
			{ fr: 'La valeur de l’exécution précédente', en: 'The value of the previous run' },
			{ fr: 'Une `SyntaxError` de cycle', en: 'A cycle `SyntaxError`' }
		],
		0,
		{
			fr: 'Les bindings ESM sont dans leur zone morte tant que l’exportateur n’a pas exécuté la déclaration, là où CommonJS rendrait `undefined`.',
			en: 'ESM bindings sit in their temporal dead zone until the exporter ran the declaration, where CommonJS would hand back `undefined`.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Deux `await import("./m.js")` successifs sur le même fichier : que rend la comparaison des deux objets ?',
			en: 'Two successive `await import("./m.js")` on the same file: what does comparing the two objects give?'
		},
		['true', 'false', { fr: 'Vrai seulement sur la première ligne', en: 'True only on the first line' }, 'TypeError'],
		0,
		{
			fr: 'Le module n’est évalué qu’une fois : chaque `import()` rend le même objet namespace, déjà rempli.',
			en: 'A module is evaluated once: every `import()` hands back the same namespace object, already filled.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Que fait `import data from "./package.json";` sans l’attribut `with { type: "json" }` ?',
			en: 'What does `import data from "./package.json";` do without the `with { type: "json" }` attribute?'
		},
		[
			'ERR_IMPORT_ATTRIBUTE_MISSING',
			{ fr: 'Ça marche : le JSON est un module valide', en: 'It works: JSON is a valid module' },
			'SyntaxError: Unexpected token',
			'undefined'
		],
		0,
		{
			fr: 'Depuis Node 22 l’attribut est obligatoire : un `.json` importé est un module JSON, et le type se déclare à l’import.',
			en: 'Since Node 22 the attribute is mandatory: an imported `.json` is a JSON module, and its type is declared at the import.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Un paquet déclare `"exports": { ".": "./main.js" }`. Que fait `require("pkg/lib/util.js")` ?',
			en: 'A package declares `"exports": { ".": "./main.js" }`. What does `require("pkg/lib/util.js")` do?'
		},
		[
			'ERR_PACKAGE_PATH_NOT_EXPORTED',
			{ fr: 'Résout vers `lib/util.js`', en: 'Resolves to `lib/util.js`' },
			{ fr: 'Retombe sur `main.js`', en: 'Falls back on `main.js`' },
			'undefined'
		],
		0,
		{
			fr: '`exports` ferme le paquet : un sous-chemin non déclaré est refusé, alors que `main` laissait entrer n’importe quel fichier.',
			en: '`exports` closes the package: an undeclared subpath is refused, where `main` let any file in.'
		},
		{ mono: true }
	)
];
