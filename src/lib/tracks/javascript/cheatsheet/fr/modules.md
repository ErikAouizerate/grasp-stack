# Modules

Un fichier, un module ; un graphe, des bindings partagés. Ce que `import` ramène
n'est pas une copie mais un lien vivant, en lecture seule, évalué une seule fois.

## Les formes d'import

| Forme | Ce qu'elle lie | À retenir |
|---|---|---|
| `import x from './m.mjs'` | le binding `default` | sans accolades, c'est `default` |
| `import { x } from './m.mjs'` | l'export nommé `x` | le nom exporté, exactement |
| `import { x as y }` | un export renommé | `y` n'existe que côté importateur |
| `import * as ns` | l'objet namespace | non-extensible, sans prototype |
| `import './m.mjs'` | rien | le corps s'exécute quand même |
| `import('./m.mjs')` | une promesse | chargement à la demande |

## Un binding vivant, en lecture seule

```js
// counter.mjs
export let count = 0;
export const inc = () => count++;

// main.mjs
import { count, inc } from './counter.mjs';
inc();
count;      // 1 — la valeur courante, pas l'instantané de l'import
count = 9;  // TypeError: Assignment to constant variable.
```

L'importateur ne peut pas écrire le binding ; seul l'exportateur le fait, via une
fonction exportée. Aucune copie n'est faite à l'import : la lecture suit la valeur.

## `default` est un nom comme un autre

| Écriture | Ce qu'elle crée | Comment on l'importe |
|---|---|---|
| `export default function greet() {}` | un binding `default` | `import greet from` |
| `export default 42` | un binding `default` | `import { default as answer }` |
| `export * from './m.mjs'` | les exports nommés | `default` reste derrière |

`import { greet }` sur un module qui n'exporte qu'un `default` lève une
`SyntaxError` : le nom exporté est `default`, pas celui de la fonction.

## Évaluation : hissée, une seule fois

```js
// main.mjs
console.log('start');
import './setup.mjs';   // setup.mjs affiche 'setup'
```

Sortie : `setup` puis `start`. Les déclarations `import` sont hissées et le
module importé est évalué avant le code de l'importateur, même écrit plus bas.
Le corps d'un module s'exécute une seule fois, quel que soit le nombre
d'importateurs : le graphe rend le même namespace à tout le monde.

## L'objet namespace

```js
import * as ns from './counter.mjs';
ns.count;                // 0
ns.count = 5;            // TypeError: Cannot assign to read only property
Object.isExtensible(ns); // false
Object.isFrozen(ns);     // false — les descripteurs annoncent writable: true
```

Le namespace n'a pas de prototype (`Object.getPrototypeOf(ns)` vaut `null`) et
refuse toute écriture. `Object.isFrozen` répond `false` : un binding vivant doit
rester `writable` dans son descripteur, même si l'écriture lève.

## `import()` dynamique

```js
const module = await import('./heavy.mjs');  // une promesse, résolue en namespace
if (production) await import('./prod.mjs');  // conditionnel, légal
```

`import()` est une expression : dans un bloc, dans une fonction, derrière un
`if`. Elle ne lève jamais de façon synchrone — un fichier absent est un
**rejet**, qu'un `try`/`catch` posé autour n'attrape pas ; il faut `await`.

## ESM, CommonJS, et qui décide

| Fichier | Chargé comme | `import` | `require` |
|---|---|---|---|
| `x.mjs` | ESM, toujours | oui | oui, via le namespace |
| `x.cjs` | CommonJS, toujours | non | oui |
| `x.js` + `"type": "module"` | ESM | oui | oui |
| `x.js` + `"type": "commonjs"` | CommonJS | non | oui |
| `x.js` sans `type` | la syntaxe décide | oui, avec un avertissement | oui |

Sous `type: "commonjs"`, un `import` dans un `.js` est une `SyntaxError`, et un
`await` de haut niveau aussi : les deux sont des syntaxes de module ESM. Sans
champ `type`, Node 24 détecte la syntaxe et réexécute le fichier en ESM.

## Interop dans les deux sens

```js
// lib.cjs
module.exports = { name: 'tool' };

// main.mjs — le défaut EST module.exports, sans enveloppe
import lib from './lib.cjs';
lib.name;   // 'tool'

// main.cjs — require d'un ESM rend le namespace
const answer = require('./answer.mjs');  // export default 42
answer.default;   // 42
```

Un import nommé depuis un `.cjs` ne marche que si Node détecte le nom :
`exports.name = 'tool'` oui, `module.exports = { name: 'tool' }` non.

## `import.meta` et les cycles

```js
import.meta.url;       // 'file:///app/src/main.mjs' — une URL, pas un chemin
import.meta.dirname;   // '/app/src' — l'équivalent ESM de __dirname
__dirname;             // ReferenceError : n'existe pas en ESM
```

Un import circulaire est permis, mais un binding n'est initialisé qu'à
l'exécution de son `export`. Lu trop tôt, il est en zone morte temporelle :

```js
// b.mjs
import { a } from './a.mjs';
export const b = 'b' + a;  // ReferenceError: Cannot access 'a' before initialization
```
