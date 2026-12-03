# Fonctions et closures

Une fonction est une valeur : elle se déclare, se hisse, se passe en argument et capte
les variables de l'endroit où elle est écrite. Ce qui surprend à la lecture, c'est sa
portée et son moment d'exécution, pas sa syntaxe.

## Quatre façons de la poser

| Forme | Hissée | `this` | `arguments` |
|---|---|---|---|
| `function f() {}` | oui, utilisable avant sa ligne | dynamique | oui |
| `const f = function () {}` | non : zone morte | dynamique | oui |
| `const f = () => {}` | non : zone morte | lexical | non |
| `{ f() {} }` | — | dynamique | oui |

Une déclaration est utilisable avant sa ligne ; une fonction affectée à `const` ne
l'est pas, même si le nom est hissé : il reste dans la zone morte temporelle.

```js
hoisted(); // 'ok'
function hoisted() {
	return 'ok';
}

arrow(); // ReferenceError: Cannot access 'arrow' before initialization
const arrow = () => 'ok';
```

## Paramètres

```js
const pair = (a, b = a + 1) => [a, b];
pair(5); // [5, 6]     — b lit a
pair(5, null); // [5, null]  — un défaut ne remplace que undefined
pair(5, 6, 7); // [5, 6]     — les arguments en trop sont ignorés
```

Les valeurs par défaut sont évaluées à l'appel, de gauche à droite. Un argument
manquant vaut `undefined`, sans erreur.

| Forme | `f.length` | Reçoit les arguments |
|---|---|---|
| `(a, b)` | 2 | `arguments`, array-like |
| `(a, b = 1, c)` | 1 — `length` s'arrête au premier défaut | `arguments` |
| `(a, ...rest)` | 1 | `rest`, un vrai tableau |
| `() => {}` | 0 | rien : pas d'`arguments` |

`arguments` n'est pas un tableau : `arguments.map` vaut `undefined`, et
`Array.from(arguments)` fabrique le vrai. Une fléchée n'a pas le sien : elle lit
l'`arguments` de la fonction qui l'englobe.

## `name` et retour d'objet

```js
const greet = () => {};
greet.name; // 'greet' — déduit de l'affectation
(() => {}).name; // ''
const g = function inner() {};
g.name; // 'inner'

const point = () => ({ x: 1 }); // l'objet doit être entre parenthèses
const bad = () => {
	x: 1;
}; // rend undefined
```

## Closures : la variable, pas la valeur

```js
const old = [];
for (var i = 0; i < 3; i++) old.push(() => i);
old.map((fn) => fn()); // [3, 3, 3] — un seul i partagé

const fresh = [];
for (let i = 0; i < 3; i++) fresh.push(() => i);
fresh.map((fn) => fn()); // [0, 1, 2] — une liaison par tour
```

`var` n'a qu'une liaison pour toute la boucle ; `let` en crée une par tour. Une
fonction capte la liaison, donc elle lit la valeur de cette liaison au moment de
l'appel, pas celle de sa création.

## Callbacks : ce qu'ils reçoivent en plus

```js
[1, 2, 3].map(parseInt); // [1, NaN, NaN]
[1, 2, 3].map((n) => parseInt(n, 10)); // [1, 2, 3]
```

`map` passe `(valeur, index, tableau)` : `parseInt` prend l'index comme base. Un
callback s'exécute plus tard, donc une closure sur une variable modifiée lit la
valeur finale :

```js
let total = 0;
const read = () => total;
total = 5;
read(); // 5
```

## `return` et `typeof`

```js
function broken() {
	return;
	42; // point-virgule inséré : la fonction rend undefined
}

typeof notDeclared; // 'undefined', sans ReferenceError
```

Un `return` suivi d'un saut de ligne rend `undefined` : garder l'expression sur la
même ligne. `typeof` est le seul opérateur qui accepte un identifiant non déclaré.
