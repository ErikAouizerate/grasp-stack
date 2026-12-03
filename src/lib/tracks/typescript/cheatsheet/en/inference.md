# Annotations and inference

You do not write every type: the compiler works them out from the value, the
expression, the context. An annotation is not a formality, it is a decision
that replaces that deduction — sometimes by widening what you wanted to keep.

## `const` keeps the literal, `let` widens

| Written | Inferred type |
|---|---|
| `const status = 'ok'` | `'ok'` |
| `let status = 'ok'` | `string` |
| `const xs = [1, 2]` | `number[]` |
| `const xs = [1, 'a']` | the union of both types, as an array |
| `const cfg = { mode: 'dark' }` | `mode` widened to `string` |

`const` forbids reassignment: the literal cannot change any more, it stays the
type. `let` allows reassignment, so the type widens to the base type. An object
follows the same rule: a literal's property widens to the base type, unless you
use `as const`.

## `as const` freezes the literals, deeply

```ts
const xs = ['a', 'b'] as const; // readonly ['a', 'b']
xs.push('c'); // error: no push on a readonly

const deep = { level: { value: 1 } } as const;
deep.level.value; // type 1, and everything is readonly
```

`as const` is a matter of types: the array is not frozen at runtime, only its
type becomes read-only. A cast (`xs as unknown as string[]`) is enough to get
past it, and there is no `Object.freeze` behind it.

## The annotation replaces inference

```ts
const literal = 'ok'; // 'ok'
const widened: string = 'ok'; // string: the annotation widens

const cfg = { mode: 'dark' } as const; // { readonly mode: 'dark' }
const annotated: { mode: string } = { mode: 'dark' };
annotated.mode; // string, not 'dark'
```

An annotation does not complete what the compiler worked out, it replaces it:
what you declare is what you get, even when the value is more precise. That is
deliberate, and it is the price of widening a field on purpose (`string` rather
than `'dark'`).

## `satisfies` checks without replacing

```ts
type Mode = 'light' | 'dark';

const checked = { mode: 'dark' } satisfies { mode: Mode }; // mode: 'dark'
const declared: { mode: Mode } = { mode: 'dark' }; // mode: Mode
```

`satisfies` checks the value against a type and keeps the type it already had;
the annotation imposes its own on the result. Hence the use: validating a shape
without losing the literal inference had kept.

Three things to know:

- `satisfies` also rejects an extra key and a missing key in a fresh literal;
- it only keeps a literal when inference was keeping it already: the target
  `{ port: number }` still gives `port: number` to `{ port: 8080 }`, keeping
  `8080` takes `as const satisfies`;
- both forms are erased at runtime: no validation, no conversion.

## Parameters are never inferred

```ts
function untyped(n) {
	return n * 2;
}
// error: parameter 'n' implicitly has an 'any' type

function double(n: number) {
	return n * 2; // inferred return: number
}
```

A parameter has no value at its declaration: nothing to infer, hence `any`,
rejected by `noImplicitAny` (part of `strict`). The return type, on the other
hand, is inferred from the body: `function f(flag: boolean) { return flag ? 1 : 'one' }`
gives `number | string`, because literals widen in return position. To keep
`1 | 'one'`, annotate the return or write `as const` on it. Annotate the return
of an exported function: the contract is pinned and a contradictory branch
surfaces at its source.

## The context types the callback

```ts
['a', 'b'].map((s) => s.toUpperCase()); // s: string
```

A callback needs no annotation when it is passed straight to a typed function:
the parameter type comes from the caller. That is contextual typing, and it
holds for `map`, `filter`, `forEach` and for your own callback parameters. Pull
the callback out into a `const` and the context disappears: you have to annotate
it.

## The reflex

- annotate what is public (parameters, exported return) and let the rest infer;
- `as const` when you want to keep literals, `satisfies` when you want to check
  a shape without losing the inferred type;
- do not annotate wider than needed: `string` where `'light' | 'dark'` was
  enough removes the typo check.
