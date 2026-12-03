# Flux

Un flux est une séquence de chunks qui arrive dans le temps, pas un tableau
qu’on indexe. Le même contrat sert un fichier, une socket, `stdout` et une
réponse HTTP ; seuls le mode et la vitesse du consommateur changent.

## Quatre classes, un contrat

| Classe | Rôle | Ce qu’on écrit |
|---|---|---|
| `Readable` | produit | `push(chunk)`, `push(null)` pour finir |
| `Writable` | consomme | `write(chunk)`, `end()` |
| `Transform` | lit puis écrit | `transform(chunk, enc, cb)` |
| `PassThrough` | traverse sans changer | rien, il sert à observer |

Un flux maison se construit avec les options de la classe :
`new Readable({ read() {} })` produit, `new Writable({ write() {} })` consomme.

## Le mode décide de ce qu’est un chunk

En mode octets, un chunk est un `Buffer` ou une chaîne ; en `objectMode`, c’est
n’importe quelle valeur, comptée à l’unité. Le plafond du tampon suit le mode.

| Mode | `highWaterMark` par défaut | Ce qu’il compte |
|---|---|---|
| octets | 65 536 | des octets |
| `objectMode` | 16 | des objets |

```js
import { Readable } from 'node:stream';

Readable.from(['ab', 'cd']);   // objectMode : deux chunks, rien de concaténé
Readable.from('abc');          // une chaîne : un seul chunk, 'abc'
```

Un `Writable` en mode octets refuse le reste : `write(1)` lève
`ERR_INVALID_ARG_TYPE` en synchrone, et il faut `objectMode: true` pour écrire
des nombres ou des objets.

## Lire : la boucle asynchrone

```js
let text = '';
for await (const chunk of source) text += chunk;
```

Un `Readable` est un itérable asynchrone : `for await` attend chaque chunk et
sort seul à la fin du flux, sans écouter `data` ni `end`. Sortir par `break`
ferme le flux — l’itérateur appelle `destroy()` — et
`source.iterator({ destroyOnReturn: false })` est la variante qui le laisse
ouvert.

`setEncoding('utf8')` fait passer les chunks en chaînes et installe un
`StringDecoder` : un caractère coupé entre deux chunks est assemblé au lieu
d’arriver en deux moitiés.

## Écrire : le `false` n’est pas une perte

```js
if (!sink.write(chunk)) await once(sink, 'drain');
```

`write` rend `false` dès que la taille tamponnée atteint `highWaterMark`, et le
chunk entre quand même dans la file : c’est une invitation à attendre `drain`,
pas un rejet. `pipe` applique déjà cette règle — il met la source en pause sur
`false` et la relance sur `drain`.

Après `end()`, un `write` rend `false` et le flux émet
`ERR_STREAM_WRITE_AFTER_END` en événement : sans écouteur `error`, le processus
meurt là.

## `pipeline` : la version qui s’arrête

```js
import { pipeline } from 'node:stream/promises';

await pipeline(source, transform, sink);
```

`pipeline` enchaîne, attend la fin et détruit chaque flux de la chaîne dès qu’un
maillon échoue. Un `.pipe()` ne fait que brancher : l’erreur reste sur le maillon
fautif, la destination ne reçoit plus rien et ne se termine jamais.

Une fonction génératrice asynchrone remplace un `Transform` sans le construire :

```js
await pipeline(
  Readable.from(chunks),
  async function* (source) {
    for await (const chunk of source) yield `${chunk}!`;
  },
  sink
);
```

Un `AbortController` s’accroche à la chaîne : `pipeline(source, sink, { signal })`
rejette un `AbortError` de code `ABORT_ERR` et détruit les flux.

## `finished` observe, il n’agit pas

```js
import { finished } from 'node:stream/promises';

await finished(sink);
```

`finished` résout quand le flux a fini son travail — `finish` côté écriture,
`end` côté lecture — et rejette sur la première erreur. Il n’appelle jamais
`end()` à ta place.

## Les pièges

- `.pipe()` n’est pas `pipeline()` : sans gestion d’erreur, la chaîne reste
  ouverte et ne finit jamais.
- `data` et `for await` sont deux modes de lecture : brancher `data` passe le
  flux en mode fluide (`readableFlowing` valait `null`, il vaut `true`).
- un chunk n’est pas un enregistrement : en mode octets, la frontière tombe là
  où le tampon a été rempli, pas là où le sens s’arrête.
- `write` après `end` est une erreur émise, pas une exception : elle tue le
  processus si personne n’écoute.
