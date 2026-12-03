# Chemins et URL

Un chemin et une URL ne se manipulent pas avec les mêmes outils : `node:path`
travaille sur des chaînes dans le style de l’hôte, `URL` sur des URL normalisées.
Aucun des deux ne touche au disque.

## `join` contre `resolve`

| Expression | Rend | Pourquoi |
|---|---|---|
| `path.join('/srv', '/app')` | `/srv/app` | `join` recoud, rien n’est absolu |
| `path.resolve('/srv', '/app')` | `/app` | `resolve` repart de la racine |
| `path.join('/srv/app/', '/abs')` | `/srv/app/abs` | le segment est un morceau de plus |
| `path.resolve('/srv/app/', '/abs')` | `/abs` | le segment absolu efface ce qui précède |

`join` ne regarde jamais le dossier de travail : il recolle des segments et
normalise le résultat. `resolve` rend toujours un chemin absolu, en partant de
`process.cwd()` quand aucun segment n’est absolu.

```js
path.resolve('/srv', '..');       // '/'
path.join();                      // '.'
path.resolve();                   // le dossier de travail courant, en absolu
path.resolve('dist');             // '/srv/dist' quand cwd vaut '/srv'
```

`join()` sans argument rend `'.'`, `resolve()` sans argument rend `cwd` : les
deux ne s’échangent pas dans un `path.join(a, b)` où `b` peut commencer par `/`.

## `posix` et `win32`

`path` suit la plateforme qui exécute le code : sous Linux, `path.sep` vaut `/`
et `path.basename('C:\\srv\\app\\main.js')` rend la chaîne entière.

| Appel | Rend |
|---|---|
| `path.posix.join('a', 'b')` | `a/b` |
| `path.win32.join('a', 'b')` | `a\b` |
| `path.posix.basename('C:\\srv\\app\\main.js')` | la chaîne entière |
| `path.win32.basename('C:\\srv\\app\\main.js')` | `main.js` |

Un chemin venu d’une config, d’un log ou d’une autre machine se traite avec le
namespace de la machine qui l’a produit, jamais avec `path.sep`.

## Découper

| Appel | Rend |
|---|---|
| `path.dirname('main.js')` | `.` |
| `path.dirname('/srv/main.js')` | `/srv` |
| `path.basename('/srv/app/')` | `app` |
| `path.extname('/srv/a.tar.gz')` | `.gz` |
| `path.extname('/srv/.bashrc')` | `''` |

`dirname` rend `'.'` et non `''` pour un nom nu. `basename` avale les
séparateurs finaux. `extname` ne connaît qu’un point : sur `archive.tar.gz` il
rend `.gz` et `name` vaut `archive.tar`. `format(parse(p))` rend `p`.

## `relative`

`path.relative(base, target)` rend le chemin qui mène de `base` à `target`, et
`''` quand les deux coïncident — pas `'.'`.

```js
path.relative('/srv/app', '/srv/lib/util.js');  // '../lib/util.js'
path.relative('/srv/app', '/srv/app');          // ''
path.join('', 'x');                             // 'x', la chaîne vide disparaît
```

## Le dossier du module

```js
import.meta.dirname;                    // '/srv/src', aucun / final
import.meta.filename;                   // '/srv/src/app.js'
new URL('.', import.meta.url).pathname; // '/srv/src/', un / final
process.cwd();                          // le dossier de lancement
```

`import.meta.dirname` est le dossier du fichier, `process.cwd()` celui d’où la
commande est partie : `node src/build.js` lancé depuis `/srv` donne `cwd` à
`/srv` et `dirname` à `/srv/src`. Un chemin relatif passé à `fs` se résout contre
`cwd`, donc un script qui lit `./config.json` dépend de là où on l’a lancé.

## URL de fichier

`pathToFileURL` et `fileURLToPath` sont la seule porte sérieuse entre les deux
mondes.

```js
import { pathToFileURL, fileURLToPath } from 'node:url';

pathToFileURL('/srv/a b.js').href;      // 'file:///srv/a%20b.js'
fileURLToPath('file:///srv/a%20b.js');  // '/srv/a b.js'
fileURLToPath('file:///C:/srv/app.js'); // '/C:/srv/app.js' sous Linux
```

Une URL encode : garder `url.pathname` laisse le `%20` dans ce qu’on croyait être
un chemin, et sous Linux une URL `file:` portant un lecteur Windows rend un
chemin qui commence par `/C:`.

`new URL` résout un lien contre une base, et une base de fichier se résout depuis
son dossier.

```js
new URL('./x.js', 'file:///srv/app/main.js').href;  // 'file:///srv/app/x.js'
new URL('..', 'file:///srv/app/main.js').href;      // 'file:///srv/'
new URL('../lib/a.js', 'file:///srv/app/').href;    // 'file:///srv/lib/a.js'
new URL('./x.js', '/srv/app');                      // ERR_INVALID_URL
```

Le nom du fichier de la base est déjà ignoré quand `..` remonte. Une base sans
schéma lève `ERR_INVALID_URL`, donc `import.meta.dirname` — un chemin — ne peut
pas servir de base : il faut `import.meta.url`.

## Quelle famille pour quoi

- un `import()`, un `href`, une balise : `URL`, avec `pathToFileURL` en amont ;
- une API `fs`, un `spawn`, un chemin de config : `path`, en `posix` ou `win32`
  quand la donnée vient d’ailleurs ;
- un fichier voisin du module : `path.join(import.meta.dirname, 'x')`, jamais `cwd`.
