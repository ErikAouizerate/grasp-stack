# What the types erase

TypeScript does not exist at runtime. What your file contains is translated to
JavaScript before V8 reads it: everything that belongs to the type disappears,
and what is left is ordinary JavaScript. Knowing what survives is the basic
skill of the language.

## What survives

| Written | Left at runtime |
|---|---|
| `let n: number` | `let n` |
| `value as string` | `value` |
| `value!` | `value` |
| `interface User {}` | nothing |
| `type Id = string` | nothing |
| `function f<T>(x: T)` | `function f(x)` |
| `f<number>(1)` | `f(1)` |
| `import type { User }` | nothing |
| `enum Tone { Low, High }` | an object, with the reverse mapping |
| `namespace Util {}` | a self-calling function |
| `private x: number` | a public field |
| `#x: number` | a private field, really private |

One reflex to keep: if a line only serves the compiler, it costs nothing at
runtime — and protects nothing either.

## `as` is not a conversion

```ts
const x = '5' as unknown as number;
console.log(x + 1); // '51', not 6
```

`as` says "trust me". The compiler removes the assertion, the value keeps its
real type. To convert, you need code: `Number(x)`, `String(x)`, `JSON.parse`, a
constructor.

Practical consequence: `value as Date` does not build a `Date`, and
`dbRow as User` does not check the row's fields. A cast never replaces
validation.

## `!` checks nothing

```ts
function initial(name?: string) {
	return name![0];
}
initial(); // TypeError: Cannot read properties of undefined
```

`!` removes `undefined` from the type. It is a promise to the compiler, not a
test. If the value can be missing, the body has to handle it (`??`, `if`, a
default value).

## Interfaces and types do not exist

```ts
interface Point {
	x: number;
	y: number;
}
const p: Point = { x: 1, y: 2 };
Object.keys(p); // ['x', 'y'] — the interface added nothing
```

An interface creates no object, no validation, no metadata. Two consequences:

- you cannot test `value instanceof Point`: there is no class;
- you cannot enumerate an interface's fields at runtime. For that you need a
  value: an object of constants, an array of keys, a schema.

Typing is structural: the shape counts, not the name. Any object with the right
fields satisfies the interface, with no shared inheritance.

## Generics disappear

```ts
function first<T>(items: T[]): T {
	return items[0];
}
first<number>(['a' as unknown as number]); // 'a'
```

A type parameter is not an argument: it is not passed, not checked, not
available. No `T` at runtime, hence no `new T()`, no `typeof T`, no `T.name`.

## What survives: values

An `enum` is a value, so it stays:

```ts
enum Tone {
	Low,
	High
}
console.log(Tone.High); // 1
console.log(Tone[1]); // 'High'
```

A numeric `enum` emits an object with the reverse mapping. A string `enum` emits
the forward direction only (`Tone.Low === 'Low'`), with no reverse index. A
`const enum` is not inlined by per-file erasure: transform mode emits an
ordinary enum, strip mode refuses the syntax like any other `enum`.

A `namespace` survives too: it becomes a self-calling function that puts its
exports on an object.

## Three erasure modes

| Mode | What it accepts | Where |
|---|---|---|
| strip | erasable syntax only | node by default on `.ts`, `ts-blank-space` |
| transform | `enum`, `namespace`, parameter properties | `tsc`, `--experimental-transform-types` |
| no emit | types checked, then erased | `tsc --noEmit` + a bundler |

In strip mode, syntax that cannot be erased does not run: node raises
`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX` at load time. `tsc`'s `erasableSyntaxOnly`
option forbids those constructs at compile time, so your code runs everywhere.

## `declare` creates nothing

```ts
declare const VERSION: string;
console.log(VERSION); // ReferenceError if nothing defined it
```

`declare` announces a symbol provided elsewhere: injected globals, an untyped
module, ambient declarations. The compiler accepts it, the line is removed, and
if the runtime provides nothing, the variable does not exist.

## What this imposes on real code

- validating input (HTTP, file, `JSON.parse`) is done with code: `typeof`, a
  schema, an `isUser` function;
- a type is there to write code that does not get things wrong, not to stop bad
  data from arriving;
- runtime type tests (`typeof`, `instanceof`, `Array.isArray`) remain necessary
  in everything that comes from outside.
