# Objects and interfaces

A typed object is a shape: fields, their type, whether they are optional.
`interface` and `type` describe the same thing; what differs is merging, the
check on extra keys, and what survives — nothing.

## `interface` merges, `type` does not

```ts
interface Config {
	mode: string;
}
interface Config {
	port: number;
} // merges: both fields coexist

type Alias = { mode: string };
type Alias = { port: number }; // error: duplicate
```

Declaration merging lets you extend an existing type (the lib, a third-party
module), and makes a field declared twice ambiguous. `type` accepts unions,
intersections, mapped types; `interface` extends and merges. Take `interface`
for a public shape, `type` for everything else.

## The excess property check

```ts
const fresh: { x: number } = { x: 1, y: 2 }; // error: y is extra

const source = { x: 1, y: 2 };
const loose: { x: number } = source; // accepted
```

The check only targets fresh literals, assigned directly. Once the value went
through a variable, the object keeps its extra keys: `loose.y` exists at runtime
and holds `2`. The type promises `x`, the value carries `y` — that is why data
from outside is validated with code, not with an annotation.

## `?` is not `| undefined`

```ts
type A = { name?: string }; // the key may be missing
type B = { name: string | undefined }; // the key must be there
const a: A = {}; // ok
const b: B = {}; // error: name is missing
```

With `?`, the key may not exist: `Object.keys(a)` does not list it. With
`| undefined`, the key is required, only its value may be `undefined`. By
default, `?` also accepts an explicitly written `undefined` value;
`exactOptionalPropertyTypes` tightens that difference.

## `readonly` applies to the property

```ts
type Cart = { readonly items: number[] };
const cart: Cart = { items: [1] };
cart.items.push(2); // ok: the property still points to the same array
cart.items = []; // error: read-only
```

`readonly` forbids reassigning the property, not mutating what it holds. To
protect the contents: `readonly number[]`, or an `as const`. None of it exists
at runtime; a cast gets past it.

## Index signatures and `Object.keys`

```ts
const counts: { [name: string]: number } = {};
Object.keys(counts); // string[]: the key type is lost

const ports = { http: 80, https: 443 };
Object.keys(ports); // string[] too
```

`Object.keys` is typed `string[]` once and for all, even on an object with known
keys. To get the keys back you need a cast
(`Object.keys(ports) as (keyof typeof ports)[]`) — exact, but yours to justify.

Every declared property must honour the index signature:

```ts
interface Bad {
	[key: string]: number;
	name: string; // error: string is not number
}
```

A `number` index signature constrains the named fields too. A `string` signature
forces every one of them to be a string.

## Structure, `implements`, utilities

```ts
type Row = { id: number };
class SqlRow implements Row {
	id = 1;
}
const row: Row = new SqlRow(); // same shape, same type
```

Typing is structural: the shape decides, never the name or a declared
inheritance. `implements` only checks at compile time and adds no hierarchy at
runtime; `instanceof Row` does not exist.

```ts
type Light = Pick<Config, 'mode'>; // { mode: string }
type NoPort = Omit<Config, 'port'>;
type Maybe = Partial<Config>; // every field optional
```

`Pick`, `Omit`, `Partial` are types: zero code at runtime. `Partial` is shallow,
a sub-object stays required:

```ts
type Draft = Partial<{ user: { name: string } }>;
const draft: Draft = { user: {} }; // error: name is missing
```

`keyof Config` unions the keys (`'mode' | 'port'`): the basis of `Pick`, `Omit`
and typed `Record`s.
