# Ce que les types effacent

TypeScript n'existe pas à l'exécution. Ce que ton fichier contient est traduit en
JavaScript avant que V8 ne le lise : tout ce qui relève du type disparaît, et ce
qui reste est du JavaScript ordinaire. Savoir ce qui survit est la compétence de
base du langage.

## Le tableau de ce qui reste

| Écrit | Reste à l'exécution |
|---|---|
| `let n: number` | `let n` |
| `value as string` | `value` |
| `value!` | `value` |
| `interface User {}` | rien |
| `type Id = string` | rien |
| `function f<T>(x: T)` | `function f(x)` |
| `f<number>(1)` | `f(1)` |
| `import type { User }` | rien |
| `enum Tone { Low, High }` | un objet, avec le mapping inverse |
| `namespace Util {}` | une fonction auto-appelée |
| `private x: number` | un champ public |
| `#x: number` | un champ privé, réellement privé |

Un seul réflexe à garder : si la ligne ne sert qu'au compilateur, elle ne coûte
rien à l'exécution — et ne protège rien non plus.

## `as` n'est pas une conversion

```ts
const x = '5' as unknown as number;
console.log(x + 1); // '51', pas 6
```

`as` dit « fais-moi confiance ». Le compilateur retire l'assertion, la valeur
garde son type réel. Pour convertir, il faut du code : `Number(x)`,
`String(x)`, `JSON.parse`, un constructeur.

Conséquence pratique : `value as Date` ne fabrique pas un `Date`, et
`dbRow as User` ne valide pas les champs de la ligne. Un cast ne remplace jamais
une validation.

## `!` ne vérifie rien

```ts
function initial(name?: string) {
	return name![0];
}
initial(); // TypeError: Cannot read properties of undefined
```

`!` retire `undefined` du type. C'est une promesse au compilateur, pas un test.
Si la valeur peut manquer, le corps doit la traiter (`??`, `if`, valeur par
défaut).

## Les interfaces et les types n'existent pas

```ts
interface Point {
	x: number;
	y: number;
}
const p: Point = { x: 1, y: 2 };
Object.keys(p); // ['x', 'y'] — l'interface n'a rien ajouté
```

Une interface ne crée aucun objet, aucune validation, aucune métadonnée. Deux
conséquences :

- on ne peut pas tester `value instanceof Point` : il n'y a pas de classe ;
- on ne peut pas énumérer les champs d'une interface à l'exécution. Pour cela il
  faut une valeur : un objet de constantes, un tableau de clés, un schéma.

Le typage est structurel : c'est la forme qui compte, pas le nom. Un objet qui a
les bons champs satisfait l'interface, sans héritage commun.

## Les génériques disparaissent

```ts
function first<T>(items: T[]): T {
	return items[0];
}
first<number>(['a' as unknown as number]); // 'a'
```

Le paramètre de type n'est pas un argument : il n'est pas transmis, pas
vérifié, pas disponible. Pas de `T` à l'exécution, donc pas de
`new T()`, pas de `typeof T`, pas de `T.name`.

## Ce qui survit : les valeurs

Un `enum` est une valeur, donc il reste :

```ts
enum Tone {
	Low,
	High
}
console.log(Tone.High); // 1
console.log(Tone[1]); // 'High'
```

Un `enum` numérique émet un objet avec le mapping inverse. Un `enum` de chaînes
n'émet que l'aller (`Tone.Low === 'Low'`), sans index inverse. Un `const enum`
n'est pas inliné par un effacement fichier par fichier : le mode transform émet
un enum ordinaire, le mode strip refuse la syntaxe comme pour tout `enum`.

Un `namespace` survit aussi : il devient une fonction auto-appelée qui pose ses
exports sur un objet.

## Trois modes d'effacement

| Mode | Ce qu'il accepte | Où |
|---|---|---|
| strip | syntaxe effaçable seulement | node par défaut sur `.ts`, `ts-blank-space` |
| transform | `enum`, `namespace`, propriétés de paramètre | `tsc`, `--experimental-transform-types` |
| sans compilation | types contrôlés puis effacés | `tsc --noEmit` + bundler |

En mode strip, une syntaxe non effaçable ne s'exécute pas : node lève
`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX` au chargement. L'option `erasableSyntaxOnly`
de `tsc` interdit ces constructions à la compilation, pour que ton code tourne
partout.

## `declare` ne crée rien

```ts
declare const VERSION: string;
console.log(VERSION); // ReferenceError si rien ne l'a défini
```

`declare` annonce un symbole fourni ailleurs : variables globales injectées,
module sans types, ambient declarations. Le compilateur l'accepte, la ligne est
retirée, et si l'exécution ne fournit rien, la variable n'existe pas.

## Ce que ça impose au code réel

- la validation d'une entrée (HTTP, fichier, `JSON.parse`) se fait avec du code :
  `typeof`, un schéma, une fonction `isUser` ;
- un type sert à écrire du code qui ne se trompe pas, pas à empêcher une donnée
  fausse d'arriver ;
- les tests de type au runtime (`typeof`, `instanceof`, `Array.isArray`) restent
  nécessaires dans tout ce qui vient de l'extérieur.
