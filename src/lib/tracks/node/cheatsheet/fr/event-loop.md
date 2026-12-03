# Boucle d’événements

Un thread, une boucle, des files. Node exécute le code synchrone jusqu’au bout,
puis repasse sur ses callbacks en attente, puis recommence. Ce qui surprend
n’est presque jamais la boucle : c’est l’ordre dans lequel elle repasse.

## Les phases d’un tour

| Phase | Ce qui y passe | À retenir |
|---|---|---|
| `timers` | les `setTimeout` et `setInterval` échus | précision à la milliseconde, pas mieux |
| `poll` | les E/S prêtes, et l’attente quand il n’y a rien | bloque le thread, sans consommer de CPU |
| `check` | les `setImmediate` | juste après `poll` |
| `close` | les fermetures de handles | dernier passage du tour |

Les phases disent *quand* un callback peut passer. Elles ne disent pas ce qui
double la file : entre deux callbacks — pas seulement entre deux phases — Node
vide la file `process.nextTick`, puis celle des microtâches (`then`,
`queueMicrotask`, reprise après un `await`).

## Deux files avant tout callback

```js
setImmediate(() => {
  process.nextTick(() => console.log('tick'));
  Promise.resolve().then(() => console.log('promise'));
  queueMicrotask(() => console.log('micro'));
});
// tick, promise, micro
```

`process.nextTick` n’a rien à voir avec `setTimeout(fn, 0)` : sa file est vidée
la première, avant les microtâches, et jusqu’à être vide. Une récursion de
`nextTick` affame donc les promesses, les timers et les E/S en même temps.

L’ordre s’inverse quand le tick est planifié depuis une microtâche : la file de
microtâches finit alors son tour avant lui.

```js
Promise.resolve().then(() => {
  console.log('promise');
  process.nextTick(() => console.log('nextTick'));
});
Promise.resolve().then(() => console.log('after'));
// promise, after, nextTick
```

## `setImmediate` contre `setTimeout(0)`

| Contexte | Ordre |
|---|---|
| dans un callback d’E/S | `setImmediate` passe toujours avant `setTimeout(fn, 0)` |
| au chargement d’un module | aucun ordre garanti |

`setTimeout(fn, 0)` ne veut pas dire « maintenant » : le délai est un minimum,
`0` est ramené à 1 ms, et au-delà de 2 147 483 647 ms Node ramène le délai à
1 ms avec un `TimeoutOverflowWarning`.

Un timer n’interrompt jamais le code déjà lancé. Un `setInterval(fn, 10)` dont
`fn` bloque 40 ms enchaîne ses tours sans pause, jamais deux à la fois, et sans
rattraper les appels manqués : la boucle n’a pas de tour en réserve.

## Ce qui bloque tout

```js
app.get('/hash', (req, res) => {
  res.send(scryptSync(req.query.password, 64)); // 200 ms de calcul synchrone
});
```

Le pool libuv ne sert qu’aux entrées/sorties : pendant ce calcul, aucun timer,
aucune requête, aucune microtâche ne passe. Pour du CPU, `worker_threads` ou un
processus enfant ; pour attendre, la variante asynchrone de la fonction.

Une chaîne de promesses qui se re-planifie sans fin ne rend jamais la main : la
file de microtâches ne se vide pas, donc la phase `timers` n’arrive jamais et
`setTimeout` ne passe plus. Un `while (true)` bloque de la même façon, en brûlant
le CPU au lieu de remplir la mémoire.

## La phase `poll` attend

Quand il n’y a rien à faire, `poll` bloque le thread sur l’appel système
jusqu’au prochain événement ou à l’échéance du prochain timer. C’est pour ça
qu’un serveur au repos ne consomme rien, et pour ça qu’un timer lointain ne
coûte pas une boucle qui tourne à vide.

## Garder le processus en vie

```js
const timer = setTimeout(() => {}, 60_000);
timer.unref(); // armé, mais ne retient plus le processus
```

Un handle référencé garde le processus en vie ; `unref()` l’en retire et `ref()`
le réinscrit. C’est le moyen de faire tourner une tâche périodique sans empêcher
un script de se terminer. `AbortSignal.timeout(ms)` s’arme sur un timer déjà
détaché : il n’empêche pas le processus de sortir.

## Les ordres à retenir

| Code | Ordre |
|---|---|
| `console.log`, `.then`, `setTimeout(fn, 0)` | synchrone, microtâche, timer |
| `.then` et `nextTick` dans un callback | `nextTick`, puis microtâches |
| `nextTick` planifié depuis un `.then` | toutes les microtâches, puis le tick |
| deux `setImmediate`, le premier planifie un `.then` | premier, microtâche, second |

Un `await` rend la main même sur une valeur nue : la suite de la fonction repart
dans une microtâche, après le code synchrone qui suit l’appel. Rien de tout ça ne
se devine à la lecture ; un tableau et `console.log` répondent en une seconde.
