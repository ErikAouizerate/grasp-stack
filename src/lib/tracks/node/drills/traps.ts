import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Valeurs en texte', en: 'Values as text' },
		signature: 'export function stringifyAll(values) {',
		prompt: {
			fr: 'Renvoie le tableau des valeurs converties en texte par ce gabarit :\n\n```js\n`${value}`\n```',
			en: 'Return the array of values converted to text by this template literal:\n\n```js\n`${value}`\n```'
		},
		examples: [
			["stringifyAll([42, 'a', null, undefined])", '["42","a","null","undefined"]'],
			['stringifyAll([Promise.resolve(1), { a: 1 }])', '["[object Promise]","[object Object]"]']
		],
		solution: 'return values.map((value) => `${value}`);',
		hints: [
			{
				fr: 'Un gabarit appelle `toString` sur la valeur : il n’inspecte pas, il ne déplie pas une promesse.',
				en: 'A template literal calls `toString` on the value: it does not inspect, it does not unwrap a promise.'
			},
			{
				fr: '`null` et `undefined` sont les deux seules valeurs que le gabarit écrit en clair.',
				en: '`null` and `undefined` are the only two values the template prints as words.'
			}
		],
		why: {
			fr: '`${promise}` donne `[object Promise]` et `${null}` donne `null` : un gabarit convertit au lieu d’attendre, donc une promesse s’affiche comme un objet.',
			en: '`${promise}` gives `[object Promise]` and `${null}` gives `null`: a template converts instead of waiting, so a promise prints as an object.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Lire ou `null`', en: 'Read or `null`' },
		signature: 'export async function readOrNull(path) {',
		setup: ["import { readFile } from 'node:fs/promises';"],
		prompt: {
			fr: 'Renvoie le contenu UTF-8 du fichier, ou `null` s’il n’existe pas — sans tester son existence avant de le lire.',
			en: 'Return the UTF-8 content of the file, or `null` when it does not exist — without checking its existence before reading.'
		},
		examples: [
			["await readOrNull('/nope/missing.txt')", 'null'],
			["await readOrNull('/tmp')", 'Error']
		],
		solution:
			"try {\n  return await readFile(path, 'utf8');\n} catch (error) {\n  if (error.code === 'ENOENT') return null;\n  throw error;\n}",
		hints: [
			{
				fr: 'Un test d’existence suivi d’une lecture laisse une fenêtre entre les deux, et le test range toutes les erreurs dans le même panier.',
				en: 'An existence check followed by a read leaves a window between them, and the check puts every error in the same basket.'
			},
			{
				fr: 'Un `try` autour de `readFile` : `ENOENT` seul devient `null`, le reste (`EISDIR`, `EACCES`) remonte.',
				en: 'A `try` around `readFile`: `ENOENT` alone becomes `null`, the rest (`EISDIR`, `EACCES`) propagates.'
			}
		],
		why: {
			fr: '`ENOENT` distingue l’absence d’un refus : rendre `null` sur toute erreur cacherait un `EISDIR` ou un `EACCES` derrière la même réponse.',
			en: '`ENOENT` tells absence from refusal: returning `null` on every error would hide an `EISDIR` or an `EACCES` behind the same answer.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'JSON sans cycle', en: 'Cycle-free JSON' },
		signature: 'export function toJSONSafe(value) {',
		prompt: {
			fr: 'Renvoie une copie de la valeur, sûre pour `JSON.stringify` : tout objet déjà rencontré pendant la descente y devient `[Circular]`.',
			en: 'Return a copy of the value that `JSON.stringify` can handle: every object already met during the descent becomes `[Circular]` in it.'
		},
		examples: [
			['toJSONSafe({ a: 1, b: [2] })', '{"a":1,"b":[2]}'],
			[
				"toJSONSafe(((node) => { node.self = node; return node; })({ name: 'a' }))",
				'{"name":"a","self":"[Circular]"}'
			]
		],
		solution:
			"const seen = new WeakSet();\nconst json = JSON.stringify(value, (key, current) => {\n  if (typeof current === 'object' && current !== null) {\n    if (seen.has(current)) return '[Circular]';\n    seen.add(current);\n  }\n  return current;\n});\nreturn JSON.parse(json);",
		hints: [
			{
				fr: '`JSON.stringify` refuse un objet qui se contient : il faut repérer les objets déjà traversés au lieu de descendre indéfiniment.',
				en: '`JSON.stringify` refuses an object that contains itself: you have to spot the objects already walked instead of descending forever.'
			},
			{
				fr: 'Le deuxième argument de `JSON.stringify` est un `replacer`, et un `WeakSet` retient les objets vus sans les garder en vie.',
				en: 'The second argument of `JSON.stringify` is a `replacer`, and a `WeakSet` remembers the objects seen without keeping them alive.'
			}
		],
		why: {
			fr: 'Le `replacer` est appelé pour chaque valeur, la racine comprise : marquer les objets dans un `WeakSet` suffit à couper le cycle que `JSON.stringify` seul signalerait par une `TypeError`.',
			en: 'The `replacer` runs for every value, the root included: marking objects in a `WeakSet` cuts the cycle that `JSON.stringify` alone would report with a `TypeError`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Copie profonde', en: 'Deep copy' },
		signature: 'export function copyConfig(config) {',
		prompt: {
			fr: 'Renvoie une copie de la config : modifier un objet imbriqué de la copie ne doit pas toucher l’original.',
			en: 'Return a copy of the config: changing a nested object of the copy must not touch the original.'
		},
		examples: [
			['copyConfig({ port: 3000 })', '{"port":3000}'],
			[
				"(() => { const original = { db: { host: 'a' } }; const copy = copyConfig(original); copy.db.host = 'b'; return original.db.host; })()",
				'"a"'
			]
		],
		solution: 'return structuredClone(config);',
		hints: [
			{
				fr: 'Un spread (`{ ...config }`) et `Object.assign` ne copient qu’un niveau : les objets imbriqués restent partagés avec l’original.',
				en: 'A spread (`{ ...config }`) and `Object.assign` copy one level only: nested objects stay shared with the original.'
			},
			{
				fr: 'Node expose `structuredClone` en global : elle descend dans les objets, tableaux, `Map`, `Set` et `Date`.',
				en: 'Node exposes `structuredClone` as a global: it descends into objects, arrays, `Map`, `Set` and `Date`.'
			}
		],
		why: {
			fr: 'Sur une config plate, les deux copies sont indiscernables ; dès qu’un objet est imbriqué, le spread laisse deux chemins vers le même objet et la modification fuit.',
			en: 'On a flat config the two copies are indistinguishable; as soon as an object is nested, the spread leaves two paths to the same object and the change leaks.'
		}
	})
];
