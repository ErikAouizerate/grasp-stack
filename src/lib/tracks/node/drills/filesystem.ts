import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Taille sur le disque', en: 'Size on disk' },
		signature: 'export async function sizeInBytes(text) {',
		setup: [
			"import { mkdtemp, rm, stat, writeFile } from 'node:fs/promises';",
			"import { tmpdir } from 'node:os';",
			"import { join } from 'node:path';"
		],
		prompt: {
			fr: 'Écris `text` en UTF-8 dans un fichier d’un dossier temporaire, renvoie sa taille en octets, et efface le dossier avant de rendre la main.',
			en: 'Write `text` as UTF-8 into a file of a temporary folder, return its size in bytes, and remove the folder before returning.'
		},
		examples: [
			["await sizeInBytes('abc')", '3'],
			["await sizeInBytes('é')", '2']
		],
		solution: [
			"const dir = await mkdtemp(join(tmpdir(), 'node-fs-'));",
			'try {',
			'  const path = join(dir, "value.txt");',
			'  await writeFile(path, text);',
			'  const info = await stat(path);',
			'  return info.size;',
			'} finally {',
			'  await rm(dir, { recursive: true, force: true });',
			'}'
		].join('\n'),
		hints: [
			{
				fr: 'Un caractère n’est pas un octet : la taille du fichier se compte en octets, alors que `text.length` compte des caractères.',
				en: 'A character is not a byte: the file size counts bytes, where `text.length` counts characters.'
			},
			{
				fr: '`stat(path)` rend un objet dont `size` est la taille en octets ; `writeFile` écrit en UTF-8 par défaut.',
				en: '`stat(path)` returns an object whose `size` is the size in bytes; `writeFile` writes UTF-8 by default.'
			}
		],
		why: {
			fr: '`é` pèse 2 octets en UTF-8 là où `"é".length` vaut 1 : `stat().size` décrit le fichier, pas la chaîne qu’on y a mise.',
			en: '`é` weighs 2 bytes in UTF-8 where `"é".length` is 1: `stat().size` describes the file, not the string that went into it.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Fichiers d’un dossier', en: 'Files in a folder' },
		signature: 'export async function listFiles(entries) {',
		setup: [
			"import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';",
			"import { tmpdir } from 'node:os';",
			"import { join } from 'node:path';"
		],
		prompt: {
			fr: 'Crée les `entries` dans un dossier temporaire — un nom qui finit par `/` est un dossier, les autres sont des fichiers — puis renvoie les noms des fichiers, triés, et efface le dossier.',
			en: 'Create the `entries` in a temporary folder — a name ending in `/` is a folder, the others are files — then return the file names, sorted, and remove the folder.'
		},
		examples: [
			["await listFiles(['b.txt', 'a.txt'])", '["a.txt","b.txt"]'],
			["await listFiles(['sub/'])", '[]']
		],
		solution: [
			"const dir = await mkdtemp(join(tmpdir(), 'node-fs-'));",
			'try {',
			'  for (const entry of entries) {',
			'    if (entry.endsWith("/")) await mkdir(join(dir, entry), { recursive: true });',
			'    else await writeFile(join(dir, entry), entry);',
			'  }',
			'  const dirents = await readdir(dir, { withFileTypes: true });',
			'  const names = dirents.filter((dirent) => !dirent.isDirectory()).map((dirent) => dirent.name);',
			'  return names.sort();',
			'} finally {',
			'  await rm(dir, { recursive: true, force: true });',
			'}'
		].join('\n'),
		hints: [
			{
				fr: 'Un nom ne dit pas ce qu’il est, et `readdir` ne trie rien : le type vient de l’entrée, l’ordre d’un tri explicite.',
				en: 'A name does not say what it is, and `readdir` sorts nothing: the type comes from the entry, the order from an explicit sort.'
			},
			{
				fr: '`readdir(dir, { withFileTypes: true })` rend des `Dirent`, dont `isDirectory()` et `name` suffisent à garder les fichiers.',
				en: '`readdir(dir, { withFileTypes: true })` returns `Dirent`s, whose `isDirectory()` and `name` are enough to keep the files.'
			}
		],
		why: {
			fr: '`withFileTypes` évite un `stat` par entrée, et `isDirectory()` répond juste là où une extension ou un `readdir` nu ne diraient rien du type.',
			en: '`withFileTypes` saves one `stat` per entry, and `isDirectory()` answers correctly where an extension or a bare `readdir` would say nothing about the type.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Créer une seule fois', en: 'Create only once' },
		signature: 'export async function createOnce(contents) {',
		setup: [
			"import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';",
			"import { tmpdir } from 'node:os';",
			"import { join } from 'node:path';"
		],
		prompt: {
			fr: 'Tente d’écrire chaque contenu de `contents` dans le même fichier d’un dossier temporaire, sans jamais écraser un contenu déjà posé. Renvoie `{ created, final }` : les tentatives réussies, et le contenu final (`null` si le fichier n’a jamais existé). Efface le dossier avant de rendre la main.',
			en: 'Try to write each content of `contents` into the same file of a temporary folder, never overwriting a content already there. Return `{ created, final }`: the successful attempts, and the final content (`null` if the file never existed). Remove the folder before returning.'
		},
		examples: [
			["await createOnce(['first', 'second'])", '{"created":[true,false],"final":"first"}'],
			['await createOnce([])', '{"created":[],"final":null}']
		],
		solution: [
			"const dir = await mkdtemp(join(tmpdir(), 'node-fs-'));",
			'try {',
			'  const path = join(dir, "cfg.json");',
			'  const created = [];',
			'  for (const content of contents) {',
			'    try {',
			'      await writeFile(path, content, { flag: "wx" });',
			'      created.push(true);',
			'    } catch (error) {',
			'      if (error.code !== "EEXIST") throw error;',
			'      created.push(false);',
			'    }',
			'  }',
			'  const final = created.includes(true) ? await readFile(path, "utf8") : null;',
			'  return { created, final };',
			'} finally {',
			'  await rm(dir, { recursive: true, force: true });',
			'}'
		].join('\n'),
		hints: [
			{
				fr: '`writeFile` seul tronque et réécrit : ce que tu cherches est un drapeau d’ouverture qui refuse une cible déjà là.',
				en: 'A bare `writeFile` truncates and rewrites: what you are after is an open flag that refuses a target already there.'
			},
			{
				fr: 'Le drapeau `"wx"` échoue en `EEXIST` sans toucher au fichier, et `readFile(path, "utf8")` relit le contenu gardé.',
				en: 'The `"wx"` flag fails with `EEXIST` without touching the file, and `readFile(path, "utf8")` reads the kept content back.'
			}
		],
		why: {
			fr: '`flag: "wx"` crée ou échoue en `EEXIST` en une seule opération, sans fenêtre entre un test d’existence et l’écriture.',
			en: '`flag: "wx"` creates or fails with `EEXIST` in one operation, with no window between an existence check and the write.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Remplacement atomique', en: 'Atomic replacement' },
		signature: 'export async function atomicReplace(contents) {',
		setup: [
			"import { mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';",
			"import { tmpdir } from 'node:os';",
			"import { join } from 'node:path';"
		],
		prompt: {
			fr: 'Écris chaque contenu de `contents` dans `cfg.json` d’un dossier temporaire, en remplaçant le fichier d’un seul `rename` à chaque fois. Renvoie `{ final, entries }` : le contenu relu (`null` s’il n’y en a pas), et les noms présents dans le dossier. Efface le dossier avant de rendre la main.',
			en: 'Write each content of `contents` into `cfg.json` of a temporary folder, replacing the file with a single `rename` every time. Return `{ final, entries }`: the content read back (`null` when there is none), and the names present in the folder. Remove the folder before returning.'
		},
		examples: [
			["await atomicReplace(['v1', 'v2'])", '{"final":"v2","entries":["cfg.json"]}'],
			['await atomicReplace([])', '{"final":null,"entries":[]}']
		],
		solution: [
			"const dir = await mkdtemp(join(tmpdir(), 'node-fs-'));",
			'try {',
			'  const target = join(dir, "cfg.json");',
			'  const temp = `${target}.tmp`;',
			'  for (const content of contents) {',
			'    await writeFile(temp, content);',
			'    await rename(temp, target);',
			'  }',
			'  const entries = (await readdir(dir)).sort();',
			'  const final = entries.length === 0 ? null : await readFile(target, "utf8");',
			'  return { final, entries };',
			'} finally {',
			'  await rm(dir, { recursive: true, force: true });',
			'}'
		].join('\n'),
		hints: [
			{
				fr: 'Le fichier temporaire doit vivre dans le dossier de la cible : un `rename` ne remplace atomiquement qu’à l’intérieur d’un même système de fichiers.',
				en: 'The temporary file has to live in the folder of the target: a `rename` only replaces atomically within one filesystem.'
			},
			{
				fr: '`rename(temp, target)` remplace la cible d’un coup, et le nom du temporaire ne doit plus apparaître dans le `readdir` final.',
				en: '`rename(temp, target)` swaps the target in one step, and the temporary name must no longer show up in the final `readdir`.'
			}
		],
		why: {
			fr: 'Un lecteur voit l’ancien fichier ou le nouveau, jamais un fichier à moitié écrit, et le dossier ne garde que `cfg.json` : le `readdir` le prouve.',
			en: 'A reader sees the old file or the new one, never a half-written file, and the folder only keeps `cfg.json`: the `readdir` proves it.'
		}
	})
];
