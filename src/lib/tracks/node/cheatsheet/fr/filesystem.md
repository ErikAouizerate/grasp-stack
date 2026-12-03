# Système de fichiers

`node:fs` sert la forme à callback, `node:fs/promises` la forme à promesse : même
contrat, deux styles, et un module ne mélange pas les deux. Un chemin relatif se
résout contre `process.cwd()`, et rien n’est créé au passage : un dossier
manquant est une erreur, pas une création implicite.

## Deux API, un seul jeu d’options

| | `node:fs` | `node:fs/promises` |
|---|---|---|
| lecture | `readFile(path, 'utf8', cb)` | `await readFile(path, 'utf8')` |
| erreur | `cb(error)` | promesse rejetée |
| constantes | `constants.COPYFILE_EXCL` | les mêmes, réexportées |

Sans callback, `readFile(path, 'utf8')` dans `node:fs` lève
`ERR_INVALID_ARG_TYPE` : `'utf8'` arrive là où le callback est attendu.

## Lire

`readFile(path)` rend un `Buffer`, `readFile(path, 'utf8')` une chaîne — seule
une chaîne se compare à du texte. Pas d’encodage, pas de décodage : le BOM d’un
fichier UTF-8 arrive dans la chaîne et `JSON.parse` bute dessus.

```js
const text = await readFile(path, 'utf8');
const config = JSON.parse(text.replace(/^\uFEFF/, ''));
```

Un dossier n’est pas un fichier : `readFile(dir)` lève `EISDIR`, là où lister
demande `readdir`.

## Écrire

| Appel | Effet sur un fichier existant |
|---|---|
| `writeFile` | tronque puis écrit |
| `appendFile` | ajoute à la fin |
| `writeFile(p, data, { flag: 'wx' })` | échoue en `EEXIST` |
| `open(p, 'w')` | tronque à l’ouverture, avant la première écriture |

`writeFile` ne crée pas les dossiers parents : un chemin dont le dossier manque
lève `ENOENT`. `mkdir(dir, { recursive: true })` crée la chaîne, ne dit rien d’un
dossier déjà là et rend `undefined` quand il n’a rien créé ; sans `recursive`,
c’est `EEXIST`.

## Lister et décrire

| Appel | Rend |
|---|---|
| `readdir(dir)` | des noms, sans le dossier devant |
| `readdir(dir, { withFileTypes: true })` | des `Dirent`, avec `isDirectory()` |
| `readdir(dir, { recursive: true })` | des chemins relatifs, sous-dossiers compris |
| `stat(path)` | les métadonnées, lien symbolique suivi |
| `lstat(path)` | les métadonnées du lien lui-même |

`stat().size` compte des octets : `é` écrit en UTF-8 pèse 2 octets, là où
`'é'.length` vaut 1.

## Effacer et remplacer

```js
await rm(dir, { recursive: true, force: true });   // idempotent
```

`rm` sur un dossier sans `recursive` lève `ERR_FS_EISDIR`, `unlink` sur le même
dossier lève `EISDIR`. `copyFile(src, dst)` écrase la destination sans rien dire,
`constants.COPYFILE_EXCL` la refuse en `EEXIST`.

Pour réécrire un fichier que d’autres lisent, on écrit à côté puis on renomme :

```js
await writeFile(`${path}.tmp`, data);
await rename(`${path}.tmp`, path);
```

`rename` remplace le nom en une opération atomique sur le même système de
fichiers : un lecteur voit l’ancien contenu ou le nouveau, jamais un fichier
tronqué. Un temporaire sur un autre disque, lui, échoue en `EXDEV`.

## Un dossier de travail

```js
const dir = await mkdtemp(join(tmpdir(), 'node-fs-'));
try {
  // écrire, lire, lister
} finally {
  await rm(dir, { recursive: true, force: true });
}
```

## Les codes qui disent quoi

| Code | Sens |
|---|---|
| `ENOENT` | le chemin n’existe pas |
| `EEXIST` | déjà là, et il ne fallait pas |
| `EISDIR` | un dossier là où un fichier était attendu |
| `ENOTDIR` | un fichier là où un dossier était attendu |
| `EACCES` | droits refusés |
