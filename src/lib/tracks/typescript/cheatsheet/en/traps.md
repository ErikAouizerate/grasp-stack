# Traps

Lines that look right and that the engine executes otherwise. All of them hold
under Node 24 with `strict: true`, and none of them fails at the compiler.

## `Object.keys`, `in` and key order

```ts
Object.keys(Object.create({ a: 1 })); // [] — nothing inherited
Object.keys({ b: 1, 2: 2, 1: 3 }); // ['1', '2', 'b']
'toString' in {}; // true — in walks the chain
Object.hasOwn({}, 'toString'); // false — the key is not own
```

`Object.keys` lists own enumerable keys only. The order is not the written one:
integer keys come first, ascending, then the rest in insertion order. `in` walks
the prototype chain, `Object.hasOwn` does not.

## `NaN`, `typeof` and conversions

```ts
[NaN].includes(NaN); // true
[NaN].indexOf(NaN); // -1
typeof []; // 'object'
Array.isArray([]); // true — the only reliable test
const value: string | undefined = undefined;
String(value); // 'undefined' — accepts anything
value!.toString(); // TypeError: no toString on undefined
```

`includes` compares like `===`, except for `NaN`, which it finds. An array is an
object: `typeof` does not tell it from a plain object. `String(x)` converts
anything, `x.toString()` needs a value that exists.

## `any` contaminates

```ts
const raw = JSON.parse('{"user":{"name":"ada"}}'); // any
raw.user.name.toUpperCase(); // compiles
raw.user.address.city; // compiles too, TypeError at runtime
function wrap<T>(value: T) {
	return { value };
}
wrap(raw).value.anything; // any goes through generics
```

An `any` value spreads through its properties, its calls and generics:
everything it touches is `any` again, and checking resumes at runtime.
Annotating `unknown` where the input arrives stops the contamination.

## Sparse arrays

```ts
const sparse = new Array(3);
sparse.length; // 3
0 in sparse; // false — no slot, just a length
sparse.map(() => 1); // [ <3 empty items> ]: map skips the holes
new Array(3).fill(0); // [0, 0, 0]
```

`new Array(3)` does not create three slots worth `undefined`: it creates three
holes. `map` skips them, `fill` fills them, `for..of` yields them as `undefined`
— three behaviours for an array that looks full.

## `readonly` and `Object.freeze`

```ts
const xs: readonly number[] = [1];
(xs as number[]).push(2); // [1, 2]: readonly exists in the type only
const frozen = Object.freeze({ nested: { value: 1 } });
frozen.nested.value = 2; // goes through: freezing is shallow
```

`readonly` is erased, and a cast bypasses it quietly. `Object.freeze` bites on
the first level only: nested objects stay mutable.

## Copies: three depths

```ts
const source = { nested: { value: 1 } };
const spread = { ...source }; // one level
const clone = structuredClone(source); // deep, functions excepted
source.nested.value = 2;
spread.nested.value; // 2: shared
clone.nested.value; // 1: copied
```

The spread shares nested objects, `structuredClone` copies them — not
functions, which it refuses. The `JSON.parse(JSON.stringify(x))` round trip
loses `Date`s, which become ISO strings, and keys worth `undefined`, which
disappear.

## Enums and `Object.values`

```ts
enum Tone {
	Low,
	High
}
Object.values(Tone); // ['Low', 'High', 0, 1] — both directions
```

The emitted object carries the forward and the reverse direction: walking its
values brings the names with the numbers. To iterate members only, filter on
`typeof`, or move to a literal union with an `as const` array.
