# Promesses et async

Une promesse ne s’exécute pas : elle enregistre un callback. Ce que le code fait
avant le premier `await`, ce qui part en microtâche et ce qu’un `try` peut
réellement attraper se lit dans l’ordre du tour, pas dans l’ordre des lignes.

## L’ordre d’un tour

```js
setTimeout(() => log('t'), 0);
Promise.resolve().then(() => log('p'));
log('s');
// s p t
```

| File | Contenu | Vidée quand |
|---|---|---|
| pile | le corps synchrone | tout de suite |
| microtâches | `then`, `catch`, `finally`, `queueMicrotask` | à la fin du tour |
| macrotâches | `setTimeout`, `setInterval`, I/O | au tour suivant |

Toutes les microtâches passent avant la première macrotâche : un `then` écrit
après un `setTimeout(..., 0)` s’exécute quand même avant le timer.

Dans Node, `process.nextTick` a sa propre file, vidée avant les promesses — sauf
à la racine d’un module ES, où le corps du module est déjà une microtâche.

## `async` : une enveloppe, pas un moteur

```js
async function f() { return 1; }
f() instanceof Promise;   // true
f() === 1;                // false

f().then((v) => log(v));  // 1, au tour suivant
```

Le corps d’une fonction `async` s’exécute en synchrone jusqu’au premier `await` :

```js
async function g() { log('a'); await 1; log('b'); }
g(); log('c');            // a c b
```

`await` rend la main même sur une non-promesse : il ajoute toujours une
microtâche, donc une ligne de décalage.

## `try` et `return`

```js
async function inner() { throw new Error('x'); }

async function withoutAwait() { try { return inner(); } catch { return 'caught'; } }
withoutAwait();            // promesse rejetée : le catch n’a rien vu

async function withAwait() { try { return await inner(); } catch { return 'caught'; } }
withAwait();               // promesse résolue avec 'caught'
```

| Écriture | Le `catch` attrape |
|---|---|
| `return inner()` | non, le rejet reste dans la promesse rendue |
| `return await inner()` | oui |
| `inner().catch(...)` | oui, dans le callback |

## Chaînes et valeurs

```js
const p = Promise.resolve(1);
p.then((v) => v + 1).then((v) => log(v));   // 2
p.then((v) => log(v));                      // 1, avant le 2
p.then(() => { Promise.resolve(2); })       // undefined : return oublié
  .then((v) => log(v));
```

`then` rend une promesse neuve à chaque appel : deux `then` sur la même promesse
forment deux chaînes, et le maillon court passe avant le maillon long. Une
callback qui n’a pas de `return` transmet `undefined`.

## Combiner

| Appel | Sur un rejet |
|---|---|
| `Promise.all([...])` | rejette au premier échec, les autres continuent |
| `Promise.allSettled([...])` | résout avec un statut par entrée |
| `Promise.race([...])` | suit le premier règlement ; `[]` ne se règle jamais |
| `Promise.any([...])` | résout au premier succès, rejette seulement si tout échoue |

Une valeur non-promesse compte comme déjà résolue : `race([1, slow])` rend `1`.
Une fonction `async` qui rend un thenable l’adopte au lieu de le renvoyer tel
quel : son `then` est appelé et sa valeur devient le résultat.
