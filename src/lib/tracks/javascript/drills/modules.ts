import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Export par défaut', en: 'The default export' },
		'function defaultExport(namespace) {',
		{
			fr: 'Renvoie la valeur de l’export par défaut d’un module, telle qu’elle apparaît dans son namespace.',
			en: 'Return a module’s default export, as it appears in its namespace.'
		},
		[
			['defaultExport({ default: 42 })', '42'],
			["defaultExport({ default: 'tool', version: 1 })", '"tool"']
		],
		['return', 'namespace', '.default', ';'],
		[
			'return namespace;',
			'return namespace.default();',
			'return namespace.exports;',
			'return namespace.default ?? namespace;'
		],
		{
			fr: '`export default` crée un binding nommé `default` : le namespace porte la valeur sous cette clé, et cette valeur peut être n’importe quoi.',
			en: '`export default` creates a binding named `default`: the namespace holds the value under that key, and that value can be anything.'
		},
		'return namespace.default;'
	),
	d(
		'facile',
		{ fr: 'Ce que `export *` reprend', en: 'What `export *` keeps' },
		'function namedExports(namespace) {',
		{
			fr: 'Renvoie les clés qu’un `export * from` reprendrait, c’est-à-dire toutes sauf `default`.',
			en: 'Return the keys `export * from` would re-export, that is all of them except `default`.'
		},
		[
			['namedExports({ default: 1, b: 2, c: 3 })', '["b","c"]'],
			['namedExports({ default: 1 })', '[]']
		],
		['return', 'Object.keys(', 'namespace', ')', '.filter(', 'name', '=>', 'name', '!==', "'default'", ')', ';'],
		[
			'Object.values(namespace)',
			'Object.entries(namespace)',
			'Object.keys(namespace)',
			'namespace.keys()'
		],
		{
			fr: '`export *` ne recopie que les exports nommés : `default` est une clé comme une autre, que seul `export { default } from` transmet.',
			en: '`export *` copies named exports only: `default` is a key like any other, which only `export { default } from` passes on.'
		},
		"return Object.keys(namespace).filter(name => name !== 'default');"
	),
	d(
		'moyen',
		{ fr: 'URL de `import.meta.url`', en: 'The `import.meta.url` form' },
		'function fileName(metaUrl) {',
		{
			fr: '`import.meta.url` est une URL `file:`, pas un chemin : renvoie son dernier segment.',
			en: '`import.meta.url` is a `file:` URL, not a path: return its last segment.'
		},
		[
			["fileName('file:///app/src/main.mjs')", '"main.mjs"'],
			["fileName('file:///app/lib/util.mjs')", '"util.mjs"'],
			["fileName('file:///app/main.mjs?v=1')", '"main.mjs?v=1"']
		],
		['return', 'metaUrl', '.split(', "'/'", ')', '.at(', '-1', ')', ';'],
		[
			'new URL(metaUrl).pathname',
			"metaUrl.replace('file://', '')",
			'metaUrl.slice(8)',
			'metaUrl'
		],
		{
			fr: '`import.meta.url` garde le schéma `file://`, donc on découpe la chaîne ; `import.meta.filename` donne déjà le chemin sur disque.',
			en: '`import.meta.url` keeps the `file://` scheme, so you slice the string; `import.meta.filename` already gives the path on disk.'
		},
		"return metaUrl.split('/').at(-1);"
	),
	d(
		'moyen',
		{ fr: 'Vue vivante', en: 'A live view' },
		'function getLive(box) {',
		{
			fr: 'Comme un binding importé, la valeur se relit à chaque accès : renvoie une fonction qui lit `box.value` au moment de l’appel.',
			en: 'Like an imported binding, the value is read again on every access: return a function that reads `box.value` when it is called.'
		},
		[
			["getLive({ value: 'a' })()", '"a"'],
			['const box = { value: 1 }; const read = getLive(box); box.value = 2; read()', '2']
		],
		['const', 'read', '=', '()', '=>', 'box.value', ';', '\n', 'return', 'read', ';'],
		['const read = box.value;', 'return box.value;', 'const read = () => box;'],
		{
			fr: 'Une fonction qui relit la propriété suit la valeur, une copie la fige à l’instant où on la prend : c’est la différence entre un import et une constante locale.',
			en: 'A function that reads the property again follows the value, a copy freezes it at the moment you take it: that is the gap between an import and a local constant.'
		},
		'const read = () => box.value;\nreturn read;'
	)
];
