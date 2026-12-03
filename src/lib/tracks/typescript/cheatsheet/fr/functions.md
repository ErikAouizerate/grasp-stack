# Fonctions et surcharges

Une fonction TypeScript est une fonction JavaScript, plus un contrat que le
compilateur lit au site d’appel. Le contrat disparaît ; le corps reste, et c’est
lui seul qui décide de ce qui se passe.

## Surcharges : des types, un corps

```ts
function parse(value: string): number;
function parse(value: number): string;
function parse(value: string | number) {
	return typeof value === 'string' ? Number(value) : String(value);
}
parse('5'); // 5
parse.length; // 1 — l’arité du corps, pas des signatures
```

Une signature sans corps est une annotation : elle est retirée à la
compilation. Seul le corps est exécuté, et il doit gérer tous les cas déclarés :
un corps qui n’en traite qu’un seul compile et rend la mauvaise chose.

## Paramètres optionnels et valeurs par défaut

```ts
function f(a?: number, b: number) {} // erreur : optionnel avant obligatoire
function g(a = 2) {
	// a: number — le défaut a retiré undefined du type
}
function h(x?: number) {
	// x: number | undefined — pas de défaut, l’absence arrive telle quelle
}
```

Un appel peut omettre la fin des arguments, pas le milieu : l’optionnel va en
dernier. Une valeur par défaut garantit une valeur, donc le paramètre devient un
`number` dans le corps ; `?` seul laisse `undefined`.

## Le paramètre `this`

```ts
function price(this: { base: number }, factor: number) {
	return this.base * factor;
}
price(2); // erreur de compilation : this attendu
price.call({ base: 10 }, 2); // 20
price.length; // 1 : this n’est pas un argument
```

`this` est un paramètre factice, effacé : rien n’est transmis, le site d’appel
fournit la valeur. Une flèche, elle, capture `this` là où elle est écrite, donc
jamais l’objet qui l’appelle.

## `void` et les types utilitaires

```ts
type Handler = () => void;
const log: Handler = () => 42; // accepté : personne ne lit le retour
type User = ReturnType<typeof makeUser>; // { name: string; age: number }
type Args = Parameters<typeof makeUser>; // [name: string, age?: number]
```

`void` en retour de callback autorise n’importe quel retour : il signale que
l’appelant ne lit rien. `() => undefined` exigerait de rendre `undefined`.
`ReturnType` et `Parameters` lisent un type : ils n’appellent rien, ils posent
une question au compilateur.

## Variance des paramètres

```ts
interface AsMethod {
	handle(value: string): void;
}
interface AsProperty {
	handle: (value: string) => void;
}
const method: AsMethod = {
	handle(value: 'a' | 'b') {} // accepté : paramètre de méthode bivariant
};
const property: AsProperty = {
	handle(value: 'a' | 'b') {} // erreur avec strictFunctionTypes
};
```

`strictFunctionTypes` rend les fonctions contravarinantes : un callback doit
accepter au moins ce que le type promet. Les paramètres de méthode échappent à
la règle — bivariance historique, gardée pour les tableaux et les classes — et
laissent passer un paramètre plus étroit, donc faux à l’exécution.

## Rest et hissage

```ts
function sum(...values: number[]): number {
	return values.reduce((total, value) => total + value, 0);
}
sum(1, 2, 3); // 6
sum(); // 0
```

`...` collecte les arguments restants en vrai tableau, pas en objet `arguments`.

| Forme | Hissée à l’exécution |
|---|---|
| `function double(n: number)` | oui, appelable avant sa ligne |
| `const double = (n: number) => n` | non, `ReferenceError` avant |

## Signatures d’assertion

```ts
function assertString(value: unknown): asserts value is string {
	if (typeof value !== 'string') throw new TypeError('not a string');
}
const input: unknown = JSON.parse('"ada"');
assertString(input);
input.toUpperCase(); // compile : le compilateur sait
```

Une signature `asserts` rétrécit la valeur pour l’appelant, sans retour. Rien
n’est vérifié à l’exécution : si le corps ne lève pas sur une valeur fausse, le
type est un mensonge et le bug part plus loin.
