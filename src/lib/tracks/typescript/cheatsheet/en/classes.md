# Classes and modifiers

A TypeScript class is a JavaScript class with extra rules, and almost all of
them disappear at compile time. What really protects a value: `#`.

## `private` is erased

```ts
class User {
	private name: string;
	constructor(name: string) {
		this.name = name;
	}
}
JSON.stringify(new User('ada')); // '{"name":"ada"}'
```

The field is public, enumerable, serialised: the modifier gets in the way of
whoever writes in the file, not whoever receives the object.

| Written | At runtime |
|---|---|
| `private name: string` | a public, enumerable field |
| `#name: string` | a private, invisible field |
| `readonly id: number` | a mutable field |

## `#` is enforced by the engine

```ts
class Vault {
	#secret = 1;
	static has(value: object) {
		return #secret in value;
	}
}
const vault = new Vault();
Object.keys(vault); // [] — JSON.stringify(vault) gives '{}'
Vault.has(vault); // true, Vault.has({}) is false
```

`#secret in value` is the only test of a private field, inside the class body.
From outside, a `#` field has no key, no value: `'#secret' in vault` is false.

## Parameter properties and `readonly`

```ts
class Order {
	constructor(private total: number, readonly id: string) {}
}
const order = new Order(10, 'A1');
JSON.stringify(order); // '{"total":10,"id":"A1"}'
(order as { id: string }).id = 'B2'; // order.id is 'B2'
```

A parameter property declares the field and assigns it in one line: sugar.
Node refuses the syntax in strip mode (`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`), and
`readonly` forbids the write in the file only, not in memory.

## `abstract` and `implements`

```ts
abstract class Shape {
	abstract area(): number;
}
new Shape(); // error: abstract, the compiler refuses
new (Shape as unknown as new () => Shape)(); // passes: ordinary class
```

At runtime `Shape` is an ordinary class: nothing checks that `area()` was
implemented. `extends` inherits for real; `implements` only stamps a shape,
inherits nothing, and `instanceof Reader` stays impossible.

## Declared fields and initialisation order

```ts
class Base {
	get size(): number | undefined {
		return 42;
	}
}
class Box extends Base {
	size?: number; // declared, never initialised
}
console.log(new Box().size); // undefined, not 42
```

With `useDefineForClassFields` (ES2022 target), `size?: number` defines an own
property worth `undefined`: it shadows the prototype's getter. With `false`, the
declaration is erased and the getter answers — same code, two results.

In `new Child()`, the order is fixed: the parent's fields, the parent
constructor's body, then, when `super()` returns, the child's fields, then its
own body: the child reads an already initialised parent, never the reverse.

## `super`, `this` and `override`

```ts
class Counter {
	count = 0;
	bump() {
		return (this.count += 1);
	}
}
class Double extends Counter {
	bump() {
		super.bump();
		return super.bump();
	}
}
new Double().bump(); // 2 — `this` stays the instance
const { bump } = new Counter();
bump(); // TypeError: `this` is undefined in a module
```

`super.method()` walks the chain to find the method, but `this` stays the calling
instance. A detached method has no `this` left: the call site decides.

`override` is erased: it has the compiler check the method exists in the parent.
Without it — and without `noImplicitOverride` — `overide greet()` creates a dead
method, and the old one keeps answering.
