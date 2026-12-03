# Narrowing

A union says "one of these types". A narrowing is the test that says which one,
at that precise spot in the code: `typeof`, `in`, `instanceof`, a test on a
discriminant property. The compiler follows your logic; at runtime, the test
decides, not the type.

## `typeof` and its blind spots

| Expression | `typeof` gives |
|---|---|
| `null` | `'object'` |
| `[]` | `'object'` |
| `(() => {})` | `'function'` |

```ts
function size(value: string | object | null) {
	if (typeof value === 'object') {
		// value: object | null — null passes the test
	}
}
```

`typeof null` is `'object'`: the test lets `null` through, you have to add
`value !== null` to really exclude emptiness. `typeof` does not tell an array
from an object either: for that, `Array.isArray`.

## A truthiness test excludes the falsy

`if (value)` follows JavaScript's law: `0`, `''`, `NaN`, `null`, `undefined` and
`false` are falsy. At runtime, the test strips them all; in the type, only
`null`, `undefined` and the falsy literals disappear.

```ts
declare const value: string | number;
if (value) {
	value.trim(); // error: number is still possible
}
```

The compiler does not drop `number` on a truthiness test, even though `0` is
falsy: `string | number` stays `string | number`. The opposite trap is at
runtime — a `5` passes the test, and `.trim()` on a number throws a
`TypeError`.

## `in`, `instanceof`, `Array.isArray`

```ts
type Payload = { text: string } | { count: number };
function read(payload: Payload) {
	if ('text' in payload) return payload.text.toUpperCase(); // { text: string }
	return payload.count; // { count: number }
}
```

`in` narrows on the properties **declared** by the union members. At runtime, it
walks the whole prototype chain: an inherited key makes the test true without
the object carrying it.

`instanceof` asks the prototype too, and it keeps its promise on real
instances. On data coming from `JSON.parse`, it does not:
`JSON.parse('{"at":"2024-01-01"}') instanceof Date` is `false`, whatever the
content. An interface on the right does not even compile: no value.

`Array.isArray(value)` narrows to `any[]`: the container is recognised, the
element type is not.

## Discriminated unions and exhaustiveness

```ts
type Shape = { kind: 'circle'; radius: number } | { kind: 'square'; size: number };
function area(shape: Shape): number {
	switch (shape.kind) {
		case 'circle':
			return Math.PI * shape.radius ** 2;
		case 'square':
			return shape.size ** 2;
		default:
			return assertNever(shape);
	}
}
function assertNever(value: never): never {
	throw new Error(String(value));
}
```

The `kind` literal splits the union: each branch keeps one member. In a
`default` that receives nothing any more, `shape` is `never` — and the
`assertNever` call only compiles in that case. Adding a variant therefore breaks
the build at the exact place where it has to be handled: that `default` does not
protect the runtime, it protects the next commit.

## Type predicates are trusted

```ts
function isText(value: unknown): value is string {
	return typeof value === 'string';
}
function lying(value: unknown): value is string {
	return true; // accepted: the body is not checked
}
```

`value is string` is a promise, not a proof: the compiler does not check the
body, and a lying predicate passes anything as a string. Write the test in one
place, keep it small, read it as code that protects. `unknown` is the safe
counterpart of `any`: `any` turns checking off, `unknown` accepts everything and
refuses every use before a test — the type of an unvalidated `JSON.parse`, to be
narrowed before the first field read.

## A cast is not a narrowing

`as` rewrites the type the compiler knows, touches neither the value nor the
prototype, and tests nothing: `value as string` does not make `.toUpperCase()`
safe. A narrowing comes from a test the runtime actually ran; a cast, from an
assertion.

## A narrowing does not survive everything

```ts
let label: string | null = 'ada';
if (label !== null) {
	[1, 2].forEach(() => label.length); // label may change below: error
}
label = null;
```

A narrowing on a `let` does not cross a callback boundary when the variable can
still be reassigned afterwards: between the test and the call, nothing
guarantees the state. What holds: a `const`, a local copy, or a `let` whose test
is the last write.
