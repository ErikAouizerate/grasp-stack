# Pièges

Des surprises qui survivent à une relecture attentive : le code est court, il
paraît évident, et le moteur décide autrement. Tout est vérifié sous Node 24.

## ASI : le point-virgule qui tombe tout seul

```js
function f() {
  return
    1;   // f() vaut undefined
}
```

L'insertion automatique de point-virgule ferme la ligne après `return`, `throw`,
`break`, `continue` et `yield` : un `return` sans valeur est un `undefined` silencieux.

## Les opérateurs qui convertissent

| Expression | Résultat | Pourquoi |
|---|---|---|
| `[] + {}` | `'[object Object]'` | deux objets : `+` concatène `''` et `'[object Object]'` |
| `true + true` | `2` | aucun opérande chaîne : `true` vaut 1 |
| `null + 1` | `1` | `null` devient 0 |
| `undefined + 1` | `NaN` | `undefined` devient `NaN` |
| `'5' - - '5'` | `10` | deux moins, donc deux nombres |
| `[] == ![]` | `true` | `![]` vaut `false`, `[]` devient `''` puis `0` |
| `'b' + 'a' + + 'a' + 'a'` | `'baNaNa'` | le troisième `+` est unaire |

## `+new Date()` n'est pas `new Date() + 0`

| Expression | Type | Valeur |
|---|---|---|
| `+new Date()` | `'number'` | les millisecondes, via `valueOf` |
| `new Date() + 0` | `'string'` | la date `toString`, plus `'0'` collé |

Le plus unaire demande un nombre, donc `valueOf` ; dès qu'un opérande de `+` est
un objet, l'objet part en chaîne.

## Une comparaison ne s'enchaîne pas

```js
1 < 2 < 3    // true  — (1 < 2) vaut true, et true < 3
3 > 2 > 1    // false — (3 > 2) vaut true, et true > 1 est faux
```

`<` et `>` rendent un booléen, que la comparaison suivante convertit en 1 ou 0.
Pour un intervalle, deux comparaisons jointes : `lo <= x && x <= hi`.

## `map` passe trois arguments

```js
[1, 2, 3].map(parseInt);                  // [1, NaN, NaN]
[1, 2, 3].map((n) => parseInt(n, 10));    // [1, 2, 3]
```

`map` appelle le callback avec `(valeur, index, tableau)` : `parseInt(1, 0)`
vaut 1, puis `parseInt(2, 1)` et `parseInt(3, 2)` sont des `NaN`, la base 1
n'existant pas. Toute fonction à plusieurs paramètres veut une flèche.

## `delete` laisse un trou

```js
const a = [1, 2, 3];
delete a[1];
a.length;            // 3 — la longueur ne bouge pas
1 in a;              // false
JSON.stringify(a);   // '[1,null,3]' — le trou devient null
a.filter(Boolean);   // [1, 3] — filter saute les trous
```

`delete` retire la propriété, pas l'élément. Pour retirer un élément :
`splice`, `toSpliced` ou un `filter`.

## `JSON` ne porte pas tout

| Entrée | `JSON.stringify` | Pourquoi |
|---|---|---|
| `NaN`, `Infinity` | `'null'` | JSON n'a pas ces nombres |
| `undefined` | `undefined` | pas de forme JSON, aucune chaîne |
| `() => {}`, `Symbol()` | `undefined` | pas de forme JSON |
| `-0` | `'0'` | le zéro négatif n'existe pas en JSON |
| `[undefined]` | `'[null]'` | dans un tableau, la place est gardée |
| `{ a: undefined }` | `'{}'` | dans un objet, la clé disparaît |

## `typeof` répond toujours une chaîne

```js
typeof typeof 1;           // 'string'
typeof [];                 // 'object'
new Boolean(false) ? 1 : 0 // 1 — un objet est toujours truthy
```

Le second `typeof` inspecte la chaîne rendue par le premier. Et `new Boolean`,
`new Number`, `new String` créent des objets : leur valeur enfermée ne décide de
rien, un objet est truthy.

## Dates : UTC à l'entrée, locale à la sortie

```js
new Date('2024-01-01').getMonth();     // 0 à Londres, 11 à New York
new Date('2024-01-01').getUTCMonth();  // 0 partout
new Date('2024-01-01T00:00:00');       // minuit LOCAL, sans le Z
```

Une date seule `AAAA-MM-JJ` est lue comme minuit UTC ; une date-heure sans `Z`
est lue comme heure locale. Les getters sans `UTC` rendent l'heure de la
machine : à l'ouest de Greenwich, janvier devient décembre.

## `var` ne connaît pas les blocs

```js
{ var total = 1; }
total;   // 1 — hissé au niveau de la fonction ou du module

{ let local = 1; }
local;   // ReferenceError
```

## Précédence et bords

```js
-2 ** 2;      // SyntaxError: un parenthésage est exigé
(-2) ** 2;    // 4
-(2 ** 2);    // -4
Math.min();   // Infinity
Math.max();   // -Infinity
[NaN].includes(NaN);  // true
[NaN].indexOf(NaN);   // -1
```
