# Génériques

Un générique est un lien entre types : le même code, le type décidé au site
d'appel. Ce qui compte, c'est ce que l'inférence choisit, ce que la contrainte
autorise, et ce qui n'existe plus une fois compilé.

## L'inférence se fait à l'appel

```ts
function id<T>(x: T): T {
	return x;
}
id('a'); // 'a'
id<string>('a'); // string
```

Le paramètre de type est déduit de l'argument : le littéral est conservé. Un
argument de type explicite remplace cette inférence et élargit — `id<string>`
rend `string`, plus `'a'`.

```ts
function first<T>(xs: T[]): T {
	return xs[0];
}
first([]); // never : aucun élément à inférer
first<string>([]); // string, et undefined à l'exécution
```

`never` est le type sans valeur : un tableau vide n'a rien à inférer. À
l'inverse, `first<string>([])` annonce `string` alors que l'exécution rend
`undefined` — l'argument de type force la promesse sans vérifier la donnée.

## Contraintes, `keyof`, index

```ts
function count<T extends { length: number }>(value: T): number {
	return value.length;
}
count('abc'); // 3
count(42); // erreur : number n'a pas de length
```

`extends` ouvre le corps : `T` reste le type de l'argument, mais ses membres
connus deviennent lisibles. Sans contrainte, `value.length` ne compile pas.

`keyof T` donne les clés en union de littéraux, `T[K]` le type de la valeur sous
cette clé — le lien entre les deux est vérifié à l'appel :

```ts
function pluck<T, K extends keyof T>(xs: T[], key: K): T[K][] {
	return xs.map((x) => x[key]);
}
pluck([{ name: 'a', age: 1 }], 'name'); // string[]
pluck([{ name: 'a', age: 1 }], 'nope'); // erreur
```

Un défaut couvre le cas sans inférence : `function box<T = string>(value?: T)`
appelé `box()` rend `string | undefined`.

## `Record` et les types mappés

`Record<K, V>` n'est qu'un raccourci défini dans la lib :

```ts
type Ports = Record<'http' | 'https', number>; // { http: number; https: number }
const ports: Ports = { http: 80, https: 443 };
```

Sa définition, dans la lib, tient en `{ [P in K]: T }` : les clés de `K` sont
réparties sur un index signature. Aucun objet n'est créé, c'est un type effacé à
la compilation, et l'écrire à la main (`{ http: number; https: number }`)
donnait exactement le même.

## Rien de tout ça n'existe à l'exécution

```ts
function make<T>() {
	return new T(); // erreur : T est un type, pas une valeur
}
```

Un paramètre de type n'est pas un argument : il n'est pas transmis, pas vérifié
au runtime, pas disponible. Pas de `new T()`, pas de `typeof T`, pas de
`T.name` ; pour ça il faut une valeur (une classe, une factory) passée en
paramètre. Seul le paramètre de type s'efface : `class Box<T>` laisse une
`class Box` qui reste utilisable avec `instanceof`.

## Le trou de covariance des tableaux

```ts
const xs: string[] = [];
const ys: (string | number)[] = xs; // compile
ys.push(1); // xs contient 1
```

Un tableau est covariant : `string[]` est accepté là où on attend le tableau de
l'union. Le `push` qui suit écrit un nombre dans `xs`, déclaré `string[]`. Rien
n'a été copié : `ys` et `xs` sont le même tableau, et `xs[0].toUpperCase()`
lèverait sur cet élément.

`readonly string[]` ferme le trou autrement : le type reste covariant, mais
il n'expose aucune méthode d'écriture, donc le `push` qui salirait le tableau
d'origine ne compile pas. C'est une raison de plus de passer `readonly T[]` à
un paramètre qui ne modifie rien.

## `<const T>` garde les littéraux

```ts
function pick<const T>(value: T): T {
	return value;
}
pick({ kind: 'circle' }); // { readonly kind: 'circle' }
pick([1, 2]); // readonly [1, 2]
```

Un argument objet est élargi par défaut ; `const` devant `T` (TypeScript 5)
garde les littéraux, comme un `as const` sur l'argument. C'est une affaire de
types : la valeur n'est pas gelée à l'exécution.
