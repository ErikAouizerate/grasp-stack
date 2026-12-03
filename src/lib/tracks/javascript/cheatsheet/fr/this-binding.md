# this et le site d’appel

`this` ne se lit pas dans le corps de la fonction : il dépend de la façon dont
elle est appelée. Détacher une méthode, la passer en callback ou la lier change
tout, sans qu’une ligne du corps ne bouge.

## Les sites d’appel

| Appel | `this` reçu |
|---|---|
| `f()` | `undefined` en mode strict, `globalThis` sinon |
| `o.f()` | `o` |
| `f.call(a, …)` / `f.apply(a, […])` | `a`, imposé par l’appel |
| `f.bind(a)` puis `g()` | `a`, figé pour toujours |
| `new F()` | l’objet neuf, même sur une fonction liée |

Les modules ES sont toujours stricts, et le corps d’une classe aussi : dans du
code de production, un appel nu donne `undefined`, jamais `globalThis`.

## Détacher une méthode

```js
const o = { n: 1, read() { return this.n; } };
o.read();           // 1
const f = o.read;
f();                // TypeError : this vaut undefined, this.n lève
f.call(o);          // 1
const g = o.read.bind(o);
g();                // 1
```

Une référence détachée n’a plus de receveur. Le corps de `read` est identique
dans les cinq cas : seul le site d’appel décide.

## Fléchées : un `this` hérité, jamais reçu

```js
const o = {
  n: 2,
  read() { return [1].map(() => this.n)[0]; },                    // 2
  broken() { return [1].map(function () { return this.n; })[0]; } // TypeError
};
```

| Écriture | `this` | `call` / `bind` |
|---|---|---|
| `function () {}` | celui du site d’appel | le remplace |
| `() => {}` | celui de la portée englobante | ignoré |
| méthode de classe | celui du site d’appel, strict | le remplace |
| champ `read = () => this.n` | l’instance, capturée | ignoré |

Il n’y a rien à lier sur une fléchée : `f.call(a)` et `f.bind(a)` gardent le
`this` de l’endroit où elle est écrite.

## `bind` ne se réécrit pas

```js
const fn = function () { return this.n; };
const a = { n: 'a' };
const b = { n: 'b' };
fn.bind(a).bind(b)();   // 'a' — le premier bind gagne
const g = fn.bind(a);
g.call(b);              // 'a' — call ne remplace pas la liaison
new (fn.bind(a))().n;   // undefined — new ignore le receveur lié
```

`bind` sert aussi à passer une méthode en callback sans la perdre :
`setTimeout(o.read.bind(o), 0)`.

## Getters et méthodes d’objet

```js
const o = { n: 2, get double() { return this.n * 2; } };
o.double;                 // 4
const { double } = o;     // 4 : la lecture déclenche le getter, avec o comme this
Object.getOwnPropertyDescriptor(o, 'double').get.call({ n: 3 }); // 6
```

Une déstructuration lit la propriété : elle exécute le getter au lieu de
transporter une fonction. Le raccourci `read() {}` d’un objet littéral est bien
une méthode : `o.read()` reçoit `o`.

## Callbacks : qui fixe le receveur

```js
[1].map(o.read);                                   // this undefined
[1].map(function () { return this.n; }, { n: 3 }); // [3], le thisArg de map
setTimeout(o.read, 0);                             // this : l’objet Timeout de Node
```

`map`, `filter` et `forEach` acceptent un `thisArg` en dernier argument ;
`setTimeout` non : dans Node, le timer appelle le callback avec l’objet `Timeout`
comme `this`.

## Lire un `this` en trois questions

| Ce que tu lis | Ce qu’il faut vérifier |
|---|---|
| `x.f()` | `x` est-il l’objet attendu ? |
| `const f = x.f` | le receveur est perdu |
| `() => … this …` | où la fléchée est-elle écrite ? |
| `.bind(a).bind(b)` | `a` gagne |
| `f.call(null)` | une fonction stricte garde `null` |

Le reste — `this` d’un getter, d’un champ arrow, d’une fonction imbriquée — suit
les mêmes trois règles : le site d’appel, la portée d’écriture, le mode strict.
