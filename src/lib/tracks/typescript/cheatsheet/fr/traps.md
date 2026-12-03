# Pièges

Des lignes qui ont l’air justes et que le moteur exécute autrement. Toutes sont
tenues par Node 24 avec `strict: true`, et aucune ne lève au compilateur.

## `Object.keys`, `in` et l’ordre des clés

```ts
Object.keys(Object.create({ a: 1 })); // [] — rien d’hérité
Object.keys({ b: 1, 2: 2, 1: 3 }); // ['1', '2', 'b']
'toString' in {}; // true — in remonte la chaîne
Object.hasOwn({}, 'toString'); // false — la clé n’est pas propre
```

`Object.keys` ne liste que les clés propres et énumérables. L’ordre n’est pas
celui d’écriture : les clés entières passent d’abord, croissantes, puis le reste
dans l’ordre d’insertion. `in` traverse le prototype, `Object.hasOwn` non.

## `NaN`, `typeof` et les conversions

```ts
[NaN].includes(NaN); // true
[NaN].indexOf(NaN); // -1
typeof []; // 'object'
Array.isArray([]); // true — le seul test fiable
const value: string | undefined = undefined;
String(value); // 'undefined' — accepte tout
value!.toString(); // TypeError : pas de toString sur undefined
```

`includes` compare comme `===`, sauf pour `NaN` qu’il sait trouver. Un tableau
est un objet : `typeof` ne le distingue pas d’un objet ordinaire. `String(x)`
convertit n’importe quoi, `x.toString()` demande une valeur qui existe.

## `any` contamine

```ts
const raw = JSON.parse('{"user":{"name":"ada"}}'); // any
raw.user.name.toUpperCase(); // compile
raw.user.address.city; // compile aussi, TypeError à l’exécution
function wrap<T>(value: T) {
	return { value };
}
wrap(raw).value.anything; // any traverse les génériques
```

Une valeur `any` se propage par ses propriétés, ses appels et les génériques :
tout ce qu’elle touche redevient `any`, et le contrôle reprend à l’exécution.
Annoter `unknown` là où l’entrée arrive arrête la contagion.

## Tableaux creux

```ts
const sparse = new Array(3);
sparse.length; // 3
0 in sparse; // false — aucune case, juste une longueur
sparse.map(() => 1); // [ <3 empty items> ] : map saute les trous
new Array(3).fill(0); // [0, 0, 0]
```

`new Array(3)` ne crée pas trois cases valant `undefined` : il crée trois trous.
`map` les saute, `fill` les remplit, `for..of` les rend comme `undefined` — trois
comportements pour un tableau qui a l’air plein.

## `readonly` et `Object.freeze`

```ts
const xs: readonly number[] = [1];
(xs as number[]).push(2); // [1, 2] : readonly n’existe qu’au type
const frozen = Object.freeze({ nested: { value: 1 } });
frozen.nested.value = 2; // passe : le gel est superficiel
```

`readonly` est effacé, et un cast le contourne sans bruit. `Object.freeze` mord
sur le premier niveau seulement : les objets imbriqués restent mutables.

## Copies : trois profondeurs

```ts
const source = { nested: { value: 1 } };
const spread = { ...source }; // un niveau
const clone = structuredClone(source); // profond, sauf fonctions
source.nested.value = 2;
spread.nested.value; // 2 : partagé
clone.nested.value; // 1 : copié
```

Le spread partage les objets imbriqués, `structuredClone` les copie — pas les
fonctions, qu’il refuse. Le round trip `JSON.parse(JSON.stringify(x))` perd les
`Date`, devenues des chaînes ISO, et les clés valant `undefined`, qui
disparaissent.

## Enum et `Object.values`

```ts
enum Tone {
	Low,
	High
}
Object.values(Tone); // ['Low', 'High', 0, 1] — les deux sens
```

L’objet émis porte l’aller et le retour : parcourir ses valeurs ramène les noms
avec les nombres. Pour n’itérer que les membres, filtre sur `typeof`, ou passe à
une union de littéraux avec un tableau `as const`.
