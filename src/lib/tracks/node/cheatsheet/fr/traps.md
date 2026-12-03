# Pièges

Les pièges de cette page survivent à une relecture attentive : le résultat a
l’air juste, il s’exécute, et il est faux ailleurs.

## `console.log` n’imprime pas du JSON

| Valeur | `console.log` | `JSON.stringify` |
|---|---|---|
| `new Error("x")` | `Error: x` puis la pile | `{}` |
| `{ a: 1 }` en cycle | `[Circular *1]` | `TypeError` |
| `{ a: { b: { c: { d: 1 } } } }` | `{ a: { b: { c: [Object] } } }` | complet |
| `new Map([["a", 1]])` | `Map(1) { 'a' => 1 }` | `{}` |

`console.log` passe par `util.inspect` : deux niveaux de descente par défaut,
`[Object]` au-delà, `[Circular *1]` sur un cycle, et la pile complète pour une
`Error`. `inspect(value, { depth: null })` déplie tout, `{ compact: false }`
rend une ligne par propriété.

## La sortie qui se perd

`process.exit(code)` ne rend pas la main : il coupe le processus, tampons
compris. Le code que le shell lit peut donc arriver avant la sortie.

| Destination | Écriture de `stdout` | `process.exit` juste après |
|---|---|---|
| fichier | synchrone (Linux) | la sortie arrive |
| pipe (`| tee`) | asynchrone | sortie tronquée |

```js
console.log(big);        // pipe : l'écriture est en vol
process.exit(0);         // elle est perdue

console.log(big);
process.exitCode = 0;    // la boucle se vide, puis Node sort
```

Un handler `'exit'` ne fait que du synchrone : la boucle d’événements ne tourne
plus, donc un `await` dans ce handler n’est jamais repris. `'beforeExit'` s’exécute
quand la boucle se vide et accepte, lui, du travail asynchrone — mais il n’est
pas émis après un `process.exit()`.

## `existsSync`

`existsSync` répond « ce chemin existe », pas « c’est un fichier », et transforme
toute erreur en `false` :

| Appel | Rend | Pourquoi |
|---|---|---|
| `existsSync("/tmp")` | `true` | c’est un dossier, et il existe |
| `existsSync("/etc/passwd/x")` | `false` | `ENOTDIR`, pas une absence |
| `existsSync("a\u0000b")` | `false` | chemin invalide, aucune exception |

Le schéma `if (existsSync(p)) readFileSync(p)` laisse en plus une fenêtre entre
le test et la lecture, et range un `EACCES` dans le même panier qu’une absence.
Le motif correct lit et trie le code :

```js
try {
  return await readFile(path, 'utf8');
} catch (error) {
  if (error.code === 'ENOENT') return null;
  throw error;   // EACCES, EISDIR, ENOTDIR : à voir, pas à masquer
}
```

## Copier un objet ne le copie pas

```js
const copy = { ...config };        // un niveau

copy.db.host = 'b';                // config.db.host vaut aussi 'b'
```

Un spread et `Object.assign` recopient les références : sur une config plate ça
passe, dès qu’un objet est imbriqué les deux copies pointent sur le même. Node
expose `structuredClone` en global, qui descend dans les objets, tableaux, `Map`,
`Set`, `Date` — et lève `DataCloneError` sur une fonction.

## `forEach` n’attend personne

```js
[1, 2, 3].forEach(async (n) => { await save(n); });   // rend undefined
for (const n of [1, 2, 3]) await save(n);             // attend, dans l'ordre
await Promise.all([1, 2, 3].map(save));               // attend, en parallèle
```

`forEach` ignore la valeur de retour de son callback : les trois promesses
flottent, et la suite du programme part avant la première sauvegarde. `map` rend
les promesses, `forEach` les jette.

## Dossier d’un module

`__dirname` n’existe pas en ESM : c’est `import.meta.dirname`, calculé depuis
l’URL du module — une URL `data:` n’a pas de chemin, la valeur y vaut
`undefined`. `process.cwd()` est le dossier de lancement, pas celui du fichier.

## `require` d’un ESM

```js
const require = createRequire(import.meta.url);
require('./config.mjs');   // Node 24 : charge le module et rend son namespace
```

Un graphe ESM sans top-level `await` se charge par `require()` ; un graphe qui
attend à son sommet lève `ERR_REQUIRE_ASYNC_MODULE` et n’est accessible que par
`import()`. `ERR_REQUIRE_ESM` n’apparaît plus dans ce cas.

## Gabarits

Un gabarit appelle `toString`, il n’inspecte pas et n’attend pas :

```js
const p = Promise.resolve(1);
`${p}`;              // '[object Promise]'
`${null}`;           // 'null'
`${undefined}`;      // 'undefined'
console.log(p);      // Promise { 1 }
```
