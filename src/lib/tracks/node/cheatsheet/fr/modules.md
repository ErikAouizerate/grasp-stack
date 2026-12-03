# Modules

Un fichier, un module, un graphe. Node charge ce graphe une fois, dans un ordre
qui découle des `import` et non de leur position dans le fichier. Deux systèmes
cohabitent : ESM, la norme, et CommonJS, l’historique.

## Ce qui décide du système de chargement

| Fichier | Sans `"type"` | Avec `"type": "module"` |
|---|---|---|
| `x.js` | CommonJS | ESM |
| `x.mjs` | ESM | ESM |
| `x.cjs` | CommonJS | CommonJS |

Le champ `type` est lu dans le `package.json` le plus proche du fichier : le même
dossier peut contenir les deux systèmes, séparés par l’extension.

## Deux jeux de globals

| En ESM | En CommonJS |
|---|---|
| pas de `require`, pas de `module`, pas de `exports` | `require`, `module`, `exports`, `__filename`, `__dirname` |
| `import.meta.url`, `import.meta.dirname`, `import.meta.filename` | rien d’équivalent : `path.join(__dirname, …)` |

```js
// ESM : require n'existe pas, le chargeur se reconstruit
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pkg = require('./package.json');   // comme en CommonJS
console.log(__dirname);                  // ReferenceError
```

`createRequire` est la seule porte sérieuse : la résolution part de l’URL passée,
et le module CommonJS obtenu suit son propre cache.

## Les formes d’import

| Forme | Ce qu’elle lie | À retenir |
|---|---|---|
| `import x from './m.js'` | le binding `default` | sans accolades, c’est `default` |
| `import { x } from './m.js'` | l’export nommé `x` | le nom exporté, exactement |
| `import * as ns` | l’objet namespace | non-extensible, sans `default` implicite |
| `import './m.js'` | rien | le corps s’exécute quand même |
| `import('./m.js')` | une promesse | chargement à la demande |
| `export * from './m.js'` | les exports nommés | `default` reste derrière |
| `export { default } from './m.js'` | le `default` renommé | le seul moyen de le réexporter |

## Hissé, puis exécuté une seule fois

```js
console.log('a');
import './setup.js';   // setup.js affiche 'setup'
// sortie : setup, puis a
```

Les `import` sont hissés au sommet du module : le graphe entier est évalué avant
la première instruction du corps. Un module n’est évalué qu’une fois, quel que
soit le nombre de chemins qui l’atteignent, et deux `import()` du même fichier
rendent le même objet namespace.

## Un binding vivant, en lecture seule

```js
// counter.js
export let count = 0;
export const inc = () => count++;

// main.js
import { count, inc } from './counter.js';
inc();
count;      // 1 — la valeur courante
count = 9;  // TypeError: Assignment to constant variable.
```

L’importateur lit la valeur courante ; il ne peut pas l’écrire. Un cycle entre
deux modules rend la chose visible : lire un `const` pas encore initialisé lève
`ReferenceError: Cannot access 'x' before initialization`, là où CommonJS
rendrait `undefined`.

## Interop : l’ESM peut importer du CommonJS

```js
import pkg from './legacy.cjs';        // default = module.exports
import { readFile } from './legacy.cjs'; // nom deviné à la lecture statique
```

`module.exports` devient le `default`. Les exports nommés sont détectés par
analyse statique du source : un nom absent de `module.exports` est une
`SyntaxError` au liage, pas un `undefined`.

## JSON et sous-chemins

```js
import data from './package.json' with { type: 'json' };  // obligatoire depuis Node 22
```

```json
{ "exports": { ".": "./main.js" } }
```

`exports` ferme le paquet : `require('pkg/lib/util.js')` lève
`ERR_PACKAGE_PATH_NOT_EXPORTED` si le sous-chemin n’est pas déclaré. `main`,
lui, laissait entrer n’importe quel fichier du dossier.

## Top-level await

Un module ESM peut `await` à son sommet ; ses importateurs attendent qu’il soit
complètement évalué, ce que CommonJS ne sait pas faire. C’est ce qui rend
`const db = await connect();` possible dans un fichier de démarrage.
