# Prototypes et classes

Une classe est une recette de prototype, pas un objet. Ce qui vit sur le
prototype est partagé, ce qui vit sur l’instance est recréé à chaque `new`, et
le corps d’une classe ne dit pas toujours lequel des deux on lit.

## Déclaration et `new`

| Code | Résultat |
|---|---|
| `new C()` avant `class C {}` | `ReferenceError`, zone morte temporelle |
| `new (() => {})()` | `TypeError`, pas de `[[Construct]]` |
| `class C {} ; typeof C` | `'function'` |
| `Object.keys(class {})` | `[]` |

Une déclaration de classe est une liaison lexicale, pas une fonction hissée : la
ligne `class C {}` doit s’exécuter avant le premier `new C()`.

## Prototype ou instance

```js
class Box {
  size = 1;              // champ : une propriété par instance
  read() { return 1; }   // méthode : sur Box.prototype
}
const box = new Box();
Object.hasOwn(box, 'size');                // true
Object.hasOwn(box, 'read');                // false
Object.keys(Box.prototype);                // [] — les méthodes sont non énumérables
Object.getOwnPropertyNames(Box.prototype); // ['constructor', 'read']
```

| Élément | Où il vit | Partagé entre instances |
|---|---|---|
| champ `size = 1` | l’instance | non, évalué à chaque `new` |
| méthode | `C.prototype` | oui |
| `static` | le constructeur | oui |
| `#privé` | l’instance, invisible | non |

`class C { list = []; }` donne un tableau neuf par instance : rien n’est partagé
par défaut. `'read' in box` reste vrai, mais par la chaîne de prototypes.

## Champs privés

```js
class Box {
  #n = 1;
  static has(o) { return #n in o; }
  get n() { return this.#n; }
}
const box = new Box();
box.n;                // 1 — la lecture passe par le getter
JSON.stringify(box);  // '{}' — un champ # n’est pas énumérable
Box.has(box);         // true — #n in o teste la présence, pas la valeur
box.#n;               // SyntaxError : hors du corps de la classe
```

Un champ `#` n’est pas une propriété comme les autres : ni `Object.keys`, ni
`JSON.stringify`, ni l’accès depuis l’extérieur.

## Héritage, `super` et `this`

```js
class Base { constructor(n) { this.n = n; } }
class Sub extends Base {}          // constructeur implicite : super(...args)
new Sub(3).n;                      // 3

class Bad extends Base {
  constructor() { this.x = 1; super(); }   // ReferenceError
}
```

| Situation | Résultat |
|---|---|
| `this` avant `super()` | `ReferenceError` |
| sous-classe sans constructeur | un constructeur qui relaie `...args` |
| `this.label()` appelé depuis le parent | champ de la sous-classe encore absent |
| champ de la sous-classe | initialisé après le retour de `super()` |

Le constructeur du parent s’exécute avant les champs de la sous-classe : une
méthode surchargée appelée depuis `super()` lit des champs qui n’existent pas
encore.

## Constructeur : ce qui est renvoyé

```js
class Keep { constructor() { this.n = 1; return 42; } }
new Keep().n;             // 1 — une primitive est ignorée

class Swap { constructor() { return { n: 2 }; } }
new Swap().n;             // 2 — un objet remplace this
```

`new` rend toujours un objet : celui du `return` quand c’en est un, l’instance
créée sinon.

## `instanceof` et le mode strict

```js
class A { read() { return this; } }
class B extends A {}
new B() instanceof A;              // true — la chaîne remonte

const b = new B();
Object.setPrototypeOf(b, null);
b instanceof B;                    // false — la chaîne a été coupée

const { read } = new A();
read();                            // undefined : un corps de classe est strict
```

`instanceof` remonte la chaîne de prototypes de l’objet et la compare au
`prototype` actuel du constructeur ; couper un lien suffit à sortir de la classe.
