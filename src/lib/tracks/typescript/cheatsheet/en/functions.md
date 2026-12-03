# Functions and overloads

A TypeScript function is a JavaScript function, plus a contract the compiler
reads at the call site. The contract disappears; the body alone decides.

## Overloads: types, one body

```ts
function parse(value: string): number;
function parse(value: number): string;
function parse(value: string | number) {
	return typeof value === 'string' ? Number(value) : String(value);
}
parse('5'); // 5
parse.length; // 1 — the body's arity, not the signatures'
```

A signature with no body is an annotation: it is removed at compile time. Only
the body runs, and it has to handle every declared case: a body covering one
case compiles and returns the wrong thing.

## Optional parameters and defaults

```ts
function f(a?: number, b: number) {} // error: optional before required
function g(a = 2) {
	// a: number — the default removed undefined from the type
}
function h(x?: number) {
	// x: number | undefined — no default, the absence arrives as is
}
```

A call can omit the end of the argument list, not the middle: optionals go last.
A default value guarantees a value, so the parameter is a `number` inside the
body; `?` alone leaves `undefined`.

## The `this` parameter

```ts
function price(this: { base: number }, factor: number) {
	return this.base * factor;
}
price(2); // compile error: `this` expected
price.call({ base: 10 }, 2); // 20
price.length; // 1: `this` is not an argument
```

`this` is a phantom parameter, erased: nothing is passed, the call site provides
the value. An arrow captures `this` where it is written, hence never the object
that calls it.

## `void` and the utility types

```ts
type Handler = () => void;
const log: Handler = () => 42; // accepted: nobody reads the return
type User = ReturnType<typeof makeUser>; // { name: string; age: number }
type Args = Parameters<typeof makeUser>; // [name: string, age?: number]
```

`void` as a callback return allows any return: it signals that the caller reads
nothing. `() => undefined` would require returning `undefined`. `ReturnType` and
`Parameters` read a type: they call nothing, they ask the compiler a question.

## Parameter variance

```ts
interface AsMethod {
	handle(value: string): void;
}
interface AsProperty {
	handle: (value: string) => void;
}
const method: AsMethod = {
	handle(value: 'a' | 'b') {} // accepted: method parameter is bivariant
};
const property: AsProperty = {
	handle(value: 'a' | 'b') {} // error with strictFunctionTypes
};
```

`strictFunctionTypes` makes functions contravariant: a callback has to accept at
least what the type promises. Method parameters escape the rule — a historical
bivariance, kept for arrays and classes — and let a narrower parameter through,
wrong at runtime.

## Rest and hoisting

```ts
function sum(...values: number[]): number {
	return values.reduce((total, value) => total + value, 0);
}
sum(1, 2, 3); // 6
sum(); // 0
```

`...` collects the remaining arguments into a real array, not an `arguments`
object.

| Form | Hoisted at runtime |
|---|---|
| `function double(n: number)` | yes, callable before its line |
| `const double = (n: number) => n` | no, `ReferenceError` before |

## Assertion signatures

```ts
function assertString(value: unknown): asserts value is string {
	if (typeof value !== 'string') throw new TypeError('not a string');
}
const input: unknown = JSON.parse('"ada"');
assertString(input);
input.toUpperCase(); // compiles: the compiler knows
```

An `asserts` signature narrows the value for the caller, with no return. Nothing
is checked at runtime: if the body does not throw on a wrong value, the type is
a lie and the bug travels further.
