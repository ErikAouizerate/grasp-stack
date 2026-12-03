# Objets et interfaces

Un objet typé, c'est une forme : des champs, leur type, leur caractère
optionnel. `interface` et `type` décrivent la même chose ; ce qui change, ce
sont la fusion, le contrôle des clés en trop, et ce qui survit — rien.

## `interface` fusionne, `type` non

```ts
interface Config {
	mode: string;
}
interface Config {
	port: number;
} // fusionne : les deux champs cohabitent

type Alias = { mode: string };
type Alias = { port: number }; // erreur : doublon
```

La fusion de déclarations permet d'augmenter un type existant (la lib, un
module tiers), et rend un champ déclaré deux fois ambigu. `type` accepte les
unions, les intersections, les types mappés ; `interface` s'étend et fusionne.
Prends `interface` pour une forme publique, `type` pour tout le reste.

## Le contrôle des propriétés excédentaires

```ts
const fresh: { x: number } = { x: 1, y: 2 }; // erreur : y en trop

const source = { x: 1, y: 2 };
const loose: { x: number } = source; // accepté
```

Le contrôle ne vise que les littéraux frais, affectés directement. Une fois
passé par une variable, l'objet garde ses clés en trop : `loose.y` existe à
l'exécution et vaut `2`. Le type promet `x`, la valeur porte `y` — c'est
pourquoi une donnée venue de l'extérieur se valide avec du code, pas avec une
annotation.

## `?` n'est pas `| undefined`

```ts
type A = { name?: string }; // la clé peut manquer
type B = { name: string | undefined }; // la clé doit être là
const a: A = {}; // ok
const b: B = {}; // erreur : name manque
```

Avec `?`, la clé peut ne pas exister : `Object.keys(a)` ne la contient pas.
Avec `| undefined`, la clé est obligatoire, seule sa valeur peut être
`undefined`. Par défaut, `?` accepte aussi une valeur `undefined` écrite
explicitement ; `exactOptionalPropertyTypes` resserre cette différence.

## `readonly` porte sur la propriété

```ts
type Cart = { readonly items: number[] };
const cart: Cart = { items: [1] };
cart.items.push(2); // ok : la propriété désigne toujours le même tableau
cart.items = []; // erreur : lecture seule
```

`readonly` interdit la réassignation de la propriété, pas la mutation de ce
qu'elle contient. Pour protéger le contenu : `readonly number[]`, ou un
`as const`. Rien de tout ça n'existe à l'exécution, un cast passe outre.

## Index signatures et `Object.keys`

```ts
const counts: { [name: string]: number } = {};
Object.keys(counts); // string[] : le type des clés est perdu

const ports = { http: 80, https: 443 };
Object.keys(ports); // string[] aussi
```

`Object.keys` est typé `string[]` une fois pour toutes, même sur un objet aux
clés connues. Pour retrouver les clés, il faut un cast
(`Object.keys(ports) as (keyof typeof ports)[]`) — exact, mais c'est à toi de le
justifier.

Toute propriété déclarée doit respecter l'index signature :

```ts
interface Bad {
	[key: string]: number;
	name: string; // erreur : string n'est pas number
}
```

L'index signature `number` contraint aussi les champs nommés. Une signature
`string` les oblige tous à être des chaînes.

## Structure, `implements`, utilitaires

```ts
type Row = { id: number };
class SqlRow implements Row {
	id = 1;
}
const row: Row = new SqlRow(); // même forme, même type
```

Le typage est structurel : la forme décide, jamais le nom ni un héritage
déclaré. `implements` ne vérifie qu'à la compilation et n'ajoute aucune
hiérarchie à l'exécution ; `instanceof Row` n'existe pas.

```ts
type Light = Pick<Config, 'mode'>; // { mode: string }
type NoPort = Omit<Config, 'port'>;
type Maybe = Partial<Config>; // tous les champs optionnels
```

`Pick`, `Omit`, `Partial` sont des types : zéro code à l'exécution. `Partial`
est superficiel, un sous-objet reste obligatoire :

```ts
type Draft = Partial<{ user: { name: string } }>;
const draft: Draft = { user: {} }; // erreur : name manque
```

`keyof Config` réunit les clés en union (`'mode' | 'port'`) : c'est la base de
`Pick`, `Omit` et des `Record` typés.
