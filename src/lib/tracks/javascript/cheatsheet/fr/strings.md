# Chaînes

Une chaîne JavaScript est une suite **immuable** d’unités UTF-16. Toutes les
méthodes qui « modifient » une chaîne renvoient en fait une nouvelle chaîne :
c’est l’affectation qui décide de ce que tu gardes.

## Lire un caractère

| Notation | `'abcdef'` | Remarque |
|---|---|---|
| `s[1]` | `'b'` | crochets : clé existante seulement |
| `s.charAt(1)` | `'b'` | renvoie `''` hors bornes |
| `s.slice(1, 3)` | `'bc'` | fin exclue, index négatifs acceptés |
| `s.substring(1, 3)` | `'bc'` | jamais négatif, inverse les bornes |

`slice` et `substring` se ressemblent et ne se comportent pas pareil : `slice`
accepte les index négatifs, `substring` les ramène à 0 et échange les bornes si
l’ordre est inversé.

## Unités UTF-16, pas caractères

```js
'👍'.length            // 2 — deux unités UTF-16
'👍'.split('').length  // 2 — découpe par unité, le caractère est coupé
[...'👍'].length       // 1 — l'itérateur travaille par point de code
[...'a👍'].reverse().join('')       // '👍a' — l'ordre reste correct
'a👍'.split('').reverse().join('')  // '\udc4d\ud83da' — cassé
```

Dès qu’une chaîne peut contenir des accents composés ou des emoji, itère avec
`[...s]`, et ne découpe avec `split('')` que sur de l’ASCII.

## Immuable : il faut réaffecter

```js
let s = 'abc';
s.toUpperCase();       // 'ABC' — jeté, s vaut toujours 'abc'
s = s.toUpperCase();   // 'ABC'

const t = 'abc';
t[0] = 'x';            // ignoré en mode sloppy, TypeError en mode strict
```

Une chaîne ne se modifie jamais sur place : chaque méthode renvoie une nouvelle
chaîne, et `s[0] = 'x'` n’écrit rien du tout.

## Chercher

| Appel | Résultat | Type |
|---|---|---|
| `'abcdef'.indexOf('cd')` | `2` | position, `-1` si absent |
| `'abcabc'.lastIndexOf('b')` | `4` | dernière position |
| `'abcdef'.includes('cd')` | `true` | booléen |
| `'abcdef'.startsWith('abc')` | `true` | booléen |

`indexOf` te donne la position, `includes` la seule réponse vrai/faux.

## Remplacer

```js
'a-b-c'.replace('-', '+')       // 'a+b-c' — une seule occurrence
'a-b-c'.replaceAll('-', '+')    // 'a+b+c'
'a-b-c'.replace(/-/g, '+')      // 'a+b+c' — l'ancienne façon globale
```

Une chaîne comme motif ne remplace que la première occurrence ; `replaceAll`
(ou une regex avec `g`) traite toutes les autres. Le remplacement peut aussi
être une fonction : `'a1b22'.replace(/\d+/g, (n) => String(Number(n) * 2))`.

## `split` et `join`

```js
'a,b,c'.split(',')        // ['a', 'b', 'c']
'a,b,c'.split(',', 2)     // ['a', 'b'] — limite, pas le reste
'abc'.split('')           // ['a', 'b', 'c']
'a  b'.split(/\s+/)       // ['a', 'b']
['a', 'b'].join('-')      // 'a-b'
```

`split` et `join` sont inverses, et `join` convertit chaque élément en chaîne :
c’est la même conversion que `String([1, 2])`, qui vaut `'1,2'`.

## Casse, espaces, remplissage

```js
'  a b  '.trim()        // 'a b'
'  a b  '.trimStart()   // 'a b  '
'ab'.repeat(3)          // 'ababab'
'7'.padStart(3, '0')    // '007'
'7'.padEnd(3, '.')      // '7..'
```

`padStart` complète à gauche jusqu’à la longueur demandée, `padEnd` à droite :
aucun des deux ne tronque une chaîne plus longue que la cible.

## Comparer et trier

```js
'a' < 'b'            // true
'a' < 'B'            // false — 'B' vaut 66, 'a' vaut 97
'abc'.localeCompare('abd')  // -1 — un nombre, pas un booléen
```

Deux chaînes se comparent unité UTF-16 par unité UTF-16, pas par ordre
alphabétique humain : pour ignorer la casse ou les accents,
`['b', 'A'].sort((x, y) => x.localeCompare(y))`.

## Nombres vers chaînes

| Appel | Résultat | Remarque |
|---|---|---|
| `String(1e21)` | `'1e+21'` | notation exponentielle au-delà |
| `String(0.000001)` | `'0.000001'` | encore en décimal |
| `String(0.0000001)` | `'1e-7'` | idem pour les très petits |
| `(1.005).toFixed(2)` | `'1.00'` | arrondit le flottant binaire |
| `Number(' 42 ')` | `42` | les espaces sont ignorés |

`toFixed` renvoie une chaîne : il sert à afficher, pas à calculer, et le
flottant stocké n’est pas toujours celui que tu as écrit.

## Gabarits

```js
`${[1, 2]}`        // '1,2'
`${null}`          // 'null'
`${undefined}`     // 'undefined'
```

Un gabarit convertit chaque interpolation en chaîne : les objets donnent
`'[object Object]'`, les tableaux passent par `join(',')`.
