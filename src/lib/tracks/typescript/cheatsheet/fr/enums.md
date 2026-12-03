# Enums et namespaces

Un `enum` est la seule construction TypeScript qui produit du code là où les
autres effacent des annotations. C’est ce qui le rend pratique, et ce qui impose
une transformation : node refuse de le charger en mode strip.

## Ce qu’un enum numérique émet

```ts
enum Tone {
	Low,
	High
}
console.log(Tone.High); // 1
console.log(Tone[1]); // 'High' — mapping inverse
console.log(Object.keys(Tone)); // ['0', '1', 'Low', 'High']
console.log(Object.values(Tone)); // ['Low', 'High', 0, 1]
```

Sans valeur écrite, le premier membre vaut 0 et chaque suivant incrémente.
L’incrément repart de la dernière valeur numérique écrite : dans un enum dont le
premier membre vaut `Ok = 5`, le suivant vaut 6.

## Chaînes et enums hétérogènes

```ts
enum Status {
	Idle = 'idle'
}
Object.keys(Status); // ['Idle'] — aucune clé inverse
enum Mixed {
	No = 0,
	Yes = 'yes'
}
Object.keys(Mixed); // ['0', 'No', 'Yes'] — mapping partiel
```

Un enum de chaînes n’émet que l’aller : `Status[0]` n’existe pas, il n’y a pas
d’index numérique. Un enum hétérogène compile, mais seuls ses membres numériques
reçoivent une clé inverse.

| Écrit | Émis |
|---|---|
| `enum Tone { Low, High }` | les deux sens |
| `enum Status { Idle = 'idle' }` | l’aller seulement |
| `enum Mixed { No = 0, Yes = 'yes' }` | le retour pour `0` seul |

## Le nom est un type et une valeur

```ts
let tone: Tone = Tone.Low; // la valeur porte l’objet
const high: Tone = 1; // accepté : 1 est la valeur d’un membre
const count: number = Tone.High; // accepté dans l’autre sens
```

Le nom de l’enum désigne deux choses : la valeur qui porte l’objet émis, et un
type union de ses membres. Depuis TypeScript 5.0 tous les enums sont des unions :
écrire une valeur qui n’est membre d’aucun est une erreur. Un membre numérique
est compatible avec `number` ; un membre de chaîne ne l’est pas avec `string`, il
faut écrire `Status.Idle`.

## `const enum`

```ts
const enum Size {
	Small = 1,
	Large = 2
}
```

Avec `tsc`, chaque usage est remplacé par la valeur : aucun objet n’est émis,
aucun import ne survit — d’où le conflit avec `isolatedModules`, qui compile
fichier par fichier. Node n’inline rien : en mode transform il émet un enum
ordinaire, en mode strip il refuse la syntaxe.

## `namespace`

```ts
namespace Util {
	export const x = 1;
}
console.log(Util.x); // 1
```

Un namespace compile en fonction auto-appelée qui pose ses exports sur un objet.
Ce n’est pas un module : pas d’import, pas d’export ES, pas de portée isolée. Il
servait à regrouper avant les modules ; il ne sert plus à rien aujourd’hui.

## Le mode décide

| Syntaxe | strip | transform |
|---|---|---|
| `enum` | refusé | objet émis |
| `const enum` | refusé | objet émis, non inliné |
| `namespace` | refusé | IIFE |
| union de littéraux | effacé | effacé |

Sous node, `enum`, `namespace` et propriétés de paramètre demandent
`--experimental-transform-types` : en mode strip, le chargement lève
`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`. Inliner un `const enum` demande une
compilation qui voit tous les fichiers, donc `tsc`, et `erasableSyntaxOnly`
interdit ces constructions — le réglage à prendre pour du code portable.

## Union de littéraux

```ts
const TONES = ['low', 'high'] as const;
type Tone = (typeof TONES)[number]; // 'low' | 'high'
const tone: Tone = 'low';
```

L’union est effacée : zéro octet émis, zéro mapping inverse à filtrer. L’enum
existe à l’exécution, ce qui ne sert qu’à itérer ses valeurs — au prix d’un
`Object.values` qui rend aussi les noms.
