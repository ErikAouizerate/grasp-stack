# Valeurs et coercion

Avant de comparer, JavaScript convertit. Ce que le moteur fait entre les deux
opérandes décide du résultat, pas ce que le nom des variables laisse croire.

## Les types, vus par `typeof`

| Type | Exemple | `typeof` | Truthy |
|---|---|---|---|
| `undefined` | `undefined`, variable non déclarée (`typeof` seul) | `'undefined'` | non |
| `null` | `null` | `'object'` | non |
| `boolean` | `true`, `false` | `'boolean'` | — |
| `number` | `42`, `-0`, `NaN`, `Infinity` | `'number'` | oui, sauf `0`, `-0`, `NaN` |
| `bigint` | `42n` | `'bigint'` | oui, sauf `0n` |
| `string` | `'abc'`, `''` | `'string'` | oui, sauf `''` |
| `symbol` | `Symbol('x')` | `'symbol'` | oui |
| `object` | `{}`, `[]`, `new Date()` | `'object'` | oui |
| `function` | `() => {}`, `class A {}` | `'function'` | oui |

`typeof null` vaut `'object'` : un bug de 1995, gardé pour la compatibilité.
Pour tester `null`, comparer : `value === null`.

Les huit valeurs falsy, à connaître par cœur : `false`, `0`, `-0`, `0n`, `''`,
`null`, `undefined`, `NaN`. Tout le reste est truthy, `'0'`, `'false'`,
`[]` et `{}` compris.

## `==` : la table des conversions

`==` compare des valeurs, `===` compare des valeurs **et** des types. La
conversion de `==` suit des règles précises, pas le hasard :

| Expression | Résultat | Pourquoi |
|---|---|---|
| `'5' == 5` | `true` | la chaîne devient un nombre |
| `'' == 0` | `true` | `''` → `0` |
| `null == undefined` | `true` | seul couple d'égalité « faible » sans conversion |
| `null == 0` | `false` | `null` ne se convertit qu'avec `undefined` |
| `undefined == 0` | `false` | idem |
| `'0' == false` | `true` | `false` → `0`, `'0'` → `0` |
| `[] == false` | `true` | `[]` → `''` → `0` |
| `[0] == false` | `true` | `[0]` → `'0'` → `0` |
| `[1, 2] == 1` | `false` | `[1, 2]` → `'1,2'` → `NaN` |
| `NaN == NaN` | `false` | NaN n'est égal à rien, pas même à lui-même |
| `'10' < '9'` | `true` | deux chaînes : comparaison caractère par caractère |
| `'10' < 9` | `false` | un nombre : comparaison numérique |

Une règle suffit dans le code de production : `===` et `!==` partout. La seule
exception lisible est `value == null`, qui couvre `null` et `undefined` en une
comparaison — encore faut-il l'écrire exprès.

## `+` : concatène dès qu'une chaîne passe

| Expression | Résultat |
|---|---|
| `'11' + 1` | `'111'` |
| `1 + '11'` | `'111'` |
| `'11' - 1` | `10` |
| `'11' * 2` | `22` |
| `1 + 2 + '3'` | `'33'` |
| `'1' + 2 + 3` | `'123'` |
| `[] + {}` | `'[object Object]'` |
| `({}) + []` | `'[object Object]'` |
| `[1] + [2]` | `'12'` |

`+` additionne deux nombres et concatène dès qu'un opérande est une chaîne
(ou un objet, qui devient une chaîne). `-`, `*`, `/` n'existent que pour les
nombres : ils convertissent avant de calculer.

## Conversions explicites

```js
Number('')          // 0
Number(' ')         // 0
Number('12px')      // NaN  — Number est strict
Number(null)        // 0
Number(undefined)   // NaN
Number(true)        // 1
Number([])          // 0
Number([5])         // 5
Number([1, 2])      // NaN  — '1,2'
+'42'               // 42   — le moins unaire est le raccourci de Number

parseInt('12px', 10)   // 12   — lit un préfixe, s'arrête au premier caractère invalide
parseInt('0x10', 10)   // 0    — la base 10 ignore le préfixe hexadécimal
parseInt('0x10')       // 16   — sans base, le préfixe est interprété
parseFloat('3.9px')    // 3.9
Number.parseInt === parseInt // true, c'est le même appel
```

`Number` convertit, `parseInt` lit : le premier refuse une chaîne qui n'est pas
un nombre entier, le second prend ce qu'il peut. Toujours passer la base 10 à
`parseInt`, sinon `'0x10'` vaut 16 et `'08'` dépend du moteur.

## Flottants et arrondis

```js
0.1 + 0.2                 // 0.30000000000000004
0.1 + 0.2 === 0.3         // false
Math.abs(0.1 + 0.2 - 0.3) < Number.EPSILON  // true, la comparaison correcte
(0.1 + 0.2).toFixed(2)    // '0.30' — une chaîne, pas un nombre
1 / 3                     // 0.3333333333333333
Number.MAX_SAFE_INTEGER   // 9007199254740991
9007199254740992 + 1      // 9007199254740992 — au-delà, les entiers se perdent
```

| Appel | Résultat |
|---|---|
| `Math.round(2.5)` | `3` — les demi-entiers montent |
| `Math.round(-2.5)` | `-2` — vers +Infinity, pas vers le pair |
| `Math.floor(-2.5)` | `-3` |
| `Math.ceil(-2.5)` | `-2` |
| `Math.trunc(-2.5)` | `-2` — vers zéro |
| `Math.max()` | `-Infinity` |
| `Math.min()` | `Infinity` |
| `-0 === 0` | `true`, mais `Object.is(-0, 0)` vaut `false` |
| `1 / -0` | `-Infinity` |

## `NaN` et l'égalité qui surprend

```js
NaN === NaN            // false
Number.isNaN(NaN)      // true  — ne convertit pas
isNaN('abc')           // true  — convertit d'abord : 'abc' → NaN
Number.isNaN('abc')    // false — 'abc' n'est pas NaN
Object.is(NaN, NaN)    // true  — la seule différence avec ===
Object.is(-0, 0)       // false
Object.is('5', 5)      // false
```

`Object.is` sert aux deux cas que `===` ne distingue pas : `NaN` et le zéro
négatif. Partout ailleurs, `===` reste la règle.
