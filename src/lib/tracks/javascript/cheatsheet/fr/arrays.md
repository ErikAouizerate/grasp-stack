# Tableaux

Un tableau JavaScript est un objet à clés numériques : sa longueur, ses trous et
la référence comptent autant que son contenu. La première question à poser
devant une méthode est toujours : est-ce qu’elle modifie le tableau reçu ?

## Muter ou copier

| Méthode | Modifie le tableau ? | Renvoie |
|---|---|---|
| `push`, `pop` | oui | la nouvelle longueur, l’élément retiré |
| `shift`, `unshift` | oui | l’élément retiré, la nouvelle longueur |
| `splice` | oui | les éléments retirés |
| `sort`, `reverse` | oui | le même tableau, pas une copie |
| `slice`, `concat` | non | un nouveau tableau |
| `map`, `filter`, `flat` | non | un nouveau tableau |
| `toSorted`, `toReversed`, `with` | non | un nouveau tableau |

```js
const a = [3, 1, 2];
const b = a.sort();          // b === a : même référence, a vaut [1, 2, 3]
const c = a.toSorted();      // c !== a : copie triée
const d = [...a].sort();     // autre façon de copier avant de trier
```

`sort` et `reverse` modifient sur place **et** renvoient le tableau lui-même :
`a.sort()` et `a` désignent la même référence. Pour garder l’original, copie
d’abord avec `[...a]`, `a.slice()` ou `a.toSorted()`.

## `splice` contre `slice`

```js
const xs = [1, 2, 3, 4];
xs.slice(1, 3)        // [2, 3] — copie, xs vaut toujours [1, 2, 3, 4]
xs.splice(1, 2)       // [2, 3] — et xs vaut maintenant [1, 4]
xs.splice(1, 0, 2, 3) // [] — insertion : rien retiré, xs redevient [1, 2, 3, 4]
```

Les deux renvoient des éléments, et un seul coupe le tableau d’origine.
`splice(début, nombre, ...àInsérer)` : le deuxième argument est un compte, pas
une position de fin.

## Trier

```js
[3, 10, 2].sort()                    // [10, 2, 3] — comparaison de chaînes
[3, 10, 2].sort((a, b) => a - b)     // [2, 3, 10] — ordre numérique
[3, 10, 2].toSorted((a, b) => a - b) // idem, sans toucher à l'original
```

Sans comparateur, `sort` convertit chaque élément en chaîne : `10` passe avant
`2` parce que `'10' < '2'`. Le comparateur renvoie un nombre négatif, nul ou
positif ; un booléen (`(a, b) => a > b`) donne un tri faux mais silencieux.

## Trouver et tester

| Appel | `[1, 2, 3]` | Remarque |
|---|---|---|
| `indexOf(2)` | `1` | `-1` si absent, compare par `===` |
| `includes(2)` | `true` | booléen |
| `find((x) => x > 1)` | `2` | l’élément, ou `undefined` |
| `findIndex((x) => x > 1)` | `1` | la position, ou `-1` |
| `filter((x) => x > 1)` | `[2, 3]` | toujours un tableau |

`find` renvoie un élément ou `undefined`, `filter` renvoie toujours un tableau :
c’est le même prédicat, pas le même contrat. `NaN` est introuvable par `indexOf`
(comparaison `===`), mais `includes` le trouve.

## Réduire

```js
[1, 2, 3].reduce((total, x) => total + x)      // 6 — le premier élément amorce
[1, 2, 3].reduce((total, x) => total + x, 0)   // 6 — la valeur initiale est explicite
[].reduce((total, x) => total + x)             // TypeError, sans valeur initiale
[].reduce((total, x) => total + x, 0)          // 0
```

Fournis toujours la valeur initiale quand le tableau peut être vide : sans elle,
`reduce` prend le premier élément comme accumulateur et lève sur `[]`.

## Tableaux creux

```js
const holes = new Array(3);          // longueur 3, aucune clé
Object.keys(holes)                   // []
holes.length                         // 3
holes.map(() => 1).join('-')         // '--' — map saute les trous
Array.from({ length: 3 }, () => 1)   // [1, 1, 1] — remplit vraiment
new Array(3).fill(0)                 // [0, 0, 0] — fill remplit les trous
new Array(3).fill({})                // trois fois la même référence
```

`new Array(n)` fixe la longueur sans créer d’élément. `map`, `forEach` et
`filter` sautent les trous ; `fill` et `Array.from` les remplissent. `fill`
avec un objet recopie la référence, pas l’objet.

## Longueur et trous

```js
const xs = [1, 2, 3];
xs.length = 1        // [1] — tronque
xs.length = 3        // longueur 3, deux trous, pas des undefined
delete xs[0]         // trou en tête, length inchangée
```

`length` est inscriptible : l’abaisser coupe, l’augmenter crée des trous.
`delete` ne réindexe rien et ne change pas la longueur.

## Aplatir et recoller

```js
[1, [2, [3]]].flat()             // [1, 2, [3]] — un niveau
[1, [2, [3]]].flat(Infinity)     // [1, 2, 3]
[1, [2]].concat([3, [4]])        // [1, [2], 3, [4]] — concat n'aplatit pas
[1, 2].flatMap((x) => [x, x])    // [1, 1, 2, 2] — map puis flat
```

`flat()` sans argument descend d’un seul niveau, `concat` de zéro niveau. Pour
un aplatissement complet, `flat(Infinity)`.

## Lire le dernier élément

```js
const xs = [1, 2, 3];
xs.at(-1)       // 3
xs[-1]          // undefined — pas d'index négatif par crochets
xs.slice(-2)    // [2, 3] — une copie, pas un élément
xs[xs.length]   // undefined — une case après la fin
[].at(-1)       // undefined, sans erreur
```
