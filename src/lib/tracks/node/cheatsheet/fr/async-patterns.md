# Promesses et async

Une promesse est une valeur future, pas un thread. Rien ne s’exécute en
parallèle : deux tâches « en vol » avancent par microtâches, l’une après
l’autre. `await` ne calcule pas plus vite, il libère le thread pendant l’attente.

## `await` rend la main

```js
async function f() {
  console.log(1);
  await null; // la suite repart dans une microtâche
  console.log(2);
}
f();
console.log(3);
// 1, 3, 2
```

L’attente d’une valeur nue suffit : le corps synchrone de `f` s’arrête à
l’`await`, la suite repart après le code qui suit l’appel.

## Séquentiel ou parallèle

| Forme | Trois tâches de 30 ms | Ce qui se passe |
|---|---|---|
| `for (const t of tasks) await t()` | environ 90 ms | une tâche à la fois |
| `await Promise.all(tasks.map((t) => t()))` | environ 30 ms | les trois partent, puis l’attente |
| `tasks.forEach(async (t) => await t())` | rendu tout de suite | rien n’est attendu |

`forEach` ignore la promesse que rend le callback : la boucle finit avant les
tâches, et un échec tardif devient un rejet non géré. Un `map` sur un callback
`async` rend un tableau de promesses, pas un tableau de valeurs.

## Les quatre outils

| Outil | Se tient quand | Rejette ? |
|---|---|---|
| `Promise.all` | toutes tenues | au premier rejet |
| `Promise.allSettled` | toutes réglées, tenues ou rejetées | jamais |
| `Promise.race` | la première réglée, tenue ou rejetée | si c’est un rejet |
| `Promise.any` | la première tenue | `AggregateError` si toutes rejettent |

Les résultats gardent l’ordre des arguments, pas l’ordre d’arrivée. `all([])` se
tient immédiatement avec `[]` ; `race([])` ne se tient jamais, aucune promesse ne
peut gagner.

Aucun des quatre n’annule quoi que ce soit : `all` rejette au premier échec mais
les autres tâches continuent, `race` laisse sa perdante tourner à fond.

## Le `try` doit contenir l’`await`

```js
// faux : le catch ne voit jamais le rejet
async function load() {
  try {
    return charge(); // la promesse sort du try avant de rejeter
  } catch {
    return null;
  }
}

// juste : return await garde le rejet dans le try
async function load() {
  try {
    return await charge();
  } catch {
    return null;
  }
}
```

Un appel `async` qui n’est pas attendu ne lève rien : son rejet part dans la file
des rejets non gérés, hors de portée du `try` qui l’entoure.

## Les rejets non gérés

Par défaut, un rejet jamais attrapé affiche la pile et termine le processus avec
le code 1, sans laisser passer les timers déjà armés. Poser un écouteur remplace
ce défaut : le processus survit, et c’est à toi de marquer l’échec.

```js
process.on('unhandledRejection', (reason) => {
  console.error(reason);
  process.exitCode = 1; // sans ça, le script sort en 0
});
```

## Annuler avec un `AbortSignal`

```js
const controller = new AbortController();
const { signal } = controller;
signal.aborted; // false
controller.abort(); // true, et l'événement 'abort' part
```

`AbortSignal.timeout(ms)` rend un signal armé sur un timer détaché, dont la
`reason` est une `DOMException` nommée `TimeoutError`. `AbortSignal.any([a, b])`
suit plusieurs signaux à la fois.

Rien n’est annulé par magie : une promesse déjà tenue reste tenue, et `abort`
n’est qu’un drapeau plus un événement. C’est la boucle de la tâche qui doit
regarder `signal.aborted` ou écouter `abort`.

```js
import { setTimeout as sleep } from 'node:timers/promises';
await sleep(1_000, undefined, { signal }); // AbortError à l'annulation
```

## Deux réflexes qui évitent une boucle

```js
const { promise, resolve, reject } = Promise.withResolvers(); // Node 22+
```

`withResolvers` sort la promesse d’un exécuteur quand il faut la tenir de
l’extérieur. Et pour un lot de tâches, `allSettled` rend une entrée par promesse
(`status`, puis `value` ou `reason`) : le tri des échecs se fait après coup,
jamais au premier rejet.
