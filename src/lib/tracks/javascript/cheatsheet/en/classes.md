# Prototypes and classes

A class is a recipe for a prototype, not an object. What lives on the prototype
is shared, what lives on the instance is recreated on every `new`, and a class
body does not always say which of the two you are reading.

## Declaration and `new`

| Code | Result |
|---|---|
| `new C()` before `class C {}` | `ReferenceError`, temporal dead zone |
| `new (() => {})()` | `TypeError`, no `[[Construct]]` |
| `class C {} ; typeof C` | `'function'` |
| `Object.keys(class {})` | `[]` |

A class declaration is a lexical binding, not a hoisted function: the line
`class C {}` has to run before the first `new C()`.

## Prototype or instance

```js
class Box {
  size = 1;              // field: one property per instance
  read() { return 1; }   // method: on Box.prototype
}
const box = new Box();
Object.hasOwn(box, 'size');                // true
Object.hasOwn(box, 'read');                // false
Object.keys(Box.prototype);                // [] — methods are non-enumerable
Object.getOwnPropertyNames(Box.prototype); // ['constructor', 'read']
```

| Element | Where it lives | Shared between instances |
|---|---|---|
| field `size = 1` | the instance | no, evaluated on every `new` |
| method | `C.prototype` | yes |
| `static` | the constructor | yes |
| `#private` | the instance, invisible | no |

`class C { list = []; }` gives a fresh array per instance: nothing is shared by
default. `'read' in box` is still true, but through the prototype chain.

## Private fields

```js
class Box {
  #n = 1;
  static has(o) { return #n in o; }
  get n() { return this.#n; }
}
const box = new Box();
box.n;                // 1 — the read goes through the getter
JSON.stringify(box);  // '{}' — a # field is not enumerable
Box.has(box);         // true — #n in o tests presence, not value
box.#n;               // SyntaxError: outside the class body
```

A `#` field is not a property like the others: no `Object.keys`, no
`JSON.stringify`, no access from outside.

## Inheritance, `super` and `this`

```js
class Base { constructor(n) { this.n = n; } }
class Sub extends Base {}          // implicit constructor: super(...args)
new Sub(3).n;                      // 3

class Bad extends Base {
  constructor() { this.x = 1; super(); }   // ReferenceError
}
```

| Situation | Result |
|---|---|
| `this` before `super()` | `ReferenceError` |
| subclass with no constructor | one that forwards `...args` |
| `this.label()` called from the parent | subclass field still absent |
| subclass field | initialised after `super()` returns |

The parent constructor runs before the subclass fields: an overridden method
called from `super()` reads fields that do not exist yet.

## Constructor: what is returned

```js
class Keep { constructor() { this.n = 1; return 42; } }
new Keep().n;             // 1 — a primitive is ignored

class Swap { constructor() { return { n: 2 }; } }
new Swap().n;             // 2 — an object replaces this
```

`new` always returns an object: the one from the `return` when it is an object,
the created instance otherwise.

## `instanceof` and strict mode

```js
class A { read() { return this; } }
class B extends A {}
new B() instanceof A;              // true — the chain goes up

const b = new B();
Object.setPrototypeOf(b, null);
b instanceof B;                    // false — the chain was cut

const { read } = new A();
read();                            // undefined: a class body is strict
```

`instanceof` walks the object’s prototype chain and compares it to the
constructor’s current `prototype`; cutting one link is enough to leave the class.
