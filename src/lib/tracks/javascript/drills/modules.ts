import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Export par défaut', en: 'The default export' },
		signature: 'function defaultExport(namespace) {',
		prompt: {
			fr: 'Renvoie la valeur de l’export par défaut d’un module, telle qu’elle apparaît dans son namespace.',
			en: 'Return a module’s default export, as it appears in its namespace.'
		},
		examples: [
			['defaultExport({ default: 42 })', '42'],
			["defaultExport({ default: 'tool', version: 1 })", '"tool"']
		],
		solution: 'return namespace.default;',
		hints: [
			{
				fr: 'Le namespace n’est qu’un objet : l’export par défaut y vit sous une clé fixe, quelle que soit sa valeur.',
				en: 'The namespace is just an object: the default export lives under a fixed key, whatever its value.'
			},
			{
				fr: 'La clé fixe est `default` : un accès direct, sans parcourir les clés.',
				en: 'The fixed key is `default`: read it directly, without walking the keys.'
			}
		],
		why: {
			fr: '`export default` crée un binding nommé `default` : le namespace porte la valeur sous cette clé, et cette valeur peut être n’importe quoi.',
			en: '`export default` creates a binding named `default`: the namespace holds the value under that key, and that value can be anything.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Ce que `export *` reprend', en: 'What `export *` keeps' },
		signature: 'function namedExports(namespace) {',
		prompt: {
			fr: 'Renvoie les clés qu’un `export * from` reprendrait, c’est-à-dire toutes sauf `default`.',
			en: 'Return the keys `export * from` would re-export, that is all of them except `default`.'
		},
		examples: [
			['namedExports({ default: 1, b: 2, c: 3 })', '["b","c"]'],
			['namedExports({ default: 1 })', '[]']
		],
		solution: "return Object.keys(namespace).filter(name => name !== 'default');",
		hints: [
			{
				fr: 'Seul l’export par défaut est écarté ; un module qui n’a que lui rend une liste vide.',
				en: 'Only the default export is left out; a module holding just that one gives an empty list.'
			},
			{
				fr: '`Object.keys` puis un `filter` sur le nom `default`.',
				en: '`Object.keys` then a `filter` on the `default` name.'
			}
		],
		why: {
			fr: '`export *` ne recopie que les exports nommés : `default` est une clé comme une autre, que seul `export { default } from` transmet.',
			en: '`export *` copies named exports only: `default` is a key like any other, which only `export { default } from` passes on.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'URL de `import.meta.url`', en: 'The `import.meta.url` form' },
		signature: 'function fileName(metaUrl) {',
		prompt: {
			fr: '`import.meta.url` est une URL `file:`, pas un chemin : renvoie son dernier segment.',
			en: '`import.meta.url` is a `file:` URL, not a path: return its last segment.'
		},
		examples: [
			["fileName('file:///app/src/main.mjs')", '"main.mjs"'],
			["fileName('file:///app/lib/util.mjs')", '"util.mjs"'],
			["fileName('file:///app/main.mjs?v=1')", '"main.mjs?v=1"']
		],
		solution: "return metaUrl.split('/').at(-1);",
		hints: [
			{
				fr: 'Une URL n’est pas un chemin : le découpage doit garder la query collée au dernier segment.',
				en: 'A URL is not a path: the cut must keep the query glued to the last segment.'
			},
			{
				fr: '`split` sur le séparateur `/`, puis le dernier morceau par index négatif.',
				en: '`split` on the `/` separator, then the last piece through a negative index.'
			}
		],
		why: {
			fr: '`import.meta.url` garde le schéma `file://`, donc on découpe la chaîne ; `import.meta.filename` donne déjà le chemin sur disque.',
			en: '`import.meta.url` keeps the `file://` scheme, so you slice the string; `import.meta.filename` already gives the path on disk.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Vue vivante', en: 'A live view' },
		signature: 'function getLive(box) {',
		prompt: {
			fr: 'Comme un binding importé, la valeur se relit à chaque accès : renvoie une fonction qui lit `box.value` au moment de l’appel.',
			en: 'Like an imported binding, the value is read again on every access: return a function that reads `box.value` when it is called.'
		},
		examples: [
			["getLive({ value: 'a' })()", '"a"'],
			['const box = { value: 1 }; const read = getLive(box); box.value = 2; read()', '2']
		],
		solution: 'const read = () => box.value;\nreturn read;',
		hints: [
			{
				fr: 'La valeur doit être relue à chaque appel, pas figée à l’instant où la fonction est fabriquée.',
				en: 'The value must be read again on every call, not frozen when the function is built.'
			},
			{
				fr: 'Une fléchée fermée sur `box`, et non sur `box.value`.',
				en: 'An arrow closed over `box`, not over `box.value`.'
			}
		],
		why: {
			fr: 'Une fonction qui relit la propriété suit la valeur, une copie la fige à l’instant où on la prend : c’est la différence entre un import et une constante locale.',
			en: 'A function that reads the property again follows the value, a copy freezes it at the moment you take it: that is the gap between an import and a local constant.'
		}
	})
];
