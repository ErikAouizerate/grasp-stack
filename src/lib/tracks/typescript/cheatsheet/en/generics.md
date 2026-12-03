# Generics

A generic is a link between types: the same code, the type decided at the call
site. What counts is what inference picks, what the constraint allows, and what
no longer exists once compiled.

## Inference happens at the call

```ts
function id<T>(x: T): T {
	return x;
}
id('a'); // 'a'
id<string>('a'); // string
```

The type parameter is deduced from the argument: the literal is kept. An
explicit type argument replaces that inference and widens — `id<string>` gives
`string`, not `'a'` any more.

```ts
function first<T>(xs: T[]): T {
	return xs[0];
}
first([]); // never: no element to infer from
first<string>([]); // string, and undefined at runtime
```

`never` is the type with no value: an empty array has nothing to infer. The
other way round, `first<string>([])` announces `string` while the runtime gives
`undefined` — the type argument forces the promise without checking the data.

## Constraints, `keyof`, index

```ts
function count<T extends { length: number }>(value: T): number {
	return value.length;
}
count('abc'); // 3
count(42); // error: number has no length
```

`extends` opens the body: `T` stays the argument's type, but its known members
become readable. Without a constraint, `value.length` does not compile.

`keyof T` gives the keys as a union of literals, `T[K]` the type of the value
under that key — the link between the two is checked at the call:

```ts
function pluck<T, K extends keyof T>(xs: T[], key: K): T[K][] {
	return xs.map((x) => x[key]);
}
pluck([{ name: 'a', age: 1 }], 'name'); // string[]
pluck([{ name: 'a', age: 1 }], 'nope'); // error
```

A default covers the case with nothing to infer: `function box<T = string>(value?: T)`
called as `box()` gives `string | undefined`.

## `Record` and mapped types

`Record<K, V>` is only a shortcut defined in the lib:

```ts
type Ports = Record<'http' | 'https', number>; // { http: number; https: number }
const ports: Ports = { http: 80, https: 443 };
```

Its definition, in the lib, fits in `{ [P in K]: T }`: the keys of `K` are
spread onto an index signature. No object is created, it is a type erased at
compile time, and writing it by hand (`{ http: number; https: number }`) would
give exactly the same.

## None of it exists at runtime

```ts
function make<T>() {
	return new T(); // error: T is a type, not a value
}
```

A type parameter is not an argument: it is not passed, not checked at runtime,
not available. No `new T()`, no `typeof T`, no `T.name`; that takes a value (a
class, a factory) passed as a parameter. Only the type parameter is erased:
`class Box<T>` leaves a `class Box` that still works with `instanceof`.

## The array covariance hole

```ts
const xs: string[] = [];
const ys: (string | number)[] = xs; // compiles
ys.push(1); // xs now holds 1
```

An array is covariant: `string[]` is accepted where the array of the union is
expected. The `push` that follows writes a number into `xs`, declared
`string[]`. Nothing was copied: `ys` and `xs` are the same array, and
`xs[0].toUpperCase()` would throw on that element.

`readonly string[]` closes the hole differently: the type stays covariant, but
it exposes no write method, so the `push` that would dirty the original array
does not compile. That is one more reason to pass `readonly T[]` to a parameter
that modifies nothing.

## `<const T>` keeps literals

```ts
function pick<const T>(value: T): T {
	return value;
}
pick({ kind: 'circle' }); // { readonly kind: 'circle' }
pick([1, 2]); // readonly [1, 2]
```

An object argument widens by default; `const` before `T` (TypeScript 5) keeps
the literals, like an `as const` on the argument. It is a matter of types: the
value is not frozen at runtime.
