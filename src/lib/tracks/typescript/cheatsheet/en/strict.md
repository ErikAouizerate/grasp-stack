# Strict mode and null

`strict: true` does not check your code: it turns on a family of controls that
used to be optional. Each one catches a different kind of bug, and each one can
be switched off alone — which is what makes an existing codebase migratable.

## A family, not a switch

| Flag | What it adds |
|---|---|
| `strictNullChecks` | `null` and `undefined` leave the other types |
| `noImplicitAny` | an implicit `any` becomes an error |
| `strictFunctionTypes` | a function parameter cannot narrow |
| `strictPropertyInitialization` | a class field must be initialised |

`strict: true` turns them all on; each one stays individually settable.

## Without `strictNullChecks`

```ts
const name: string = null; // accepted without the flag
name.length; // TypeError at runtime
```

Without the flag, `null` and `undefined` belong to every type: any value can be
missing, and the compiler never says so. With it, `null` enters `string` only if
the type writes it (`string | null`), and every access demands a test.

## `??`, `?.`, `??=`

```ts
const config = { count: 0, name: '' };
console.log(config.count ?? 10); // 0
console.log(config.count || 10); // 10 — 0 is falsy
console.log(config.name ?? 'anon'); // ''
console.log(config.name || 'anon'); // 'anon' — so is the empty string
```

`||` replaces every falsy value: `0`, `''`, `NaN` are intended values that
disappear. `??` reacts to `null` and `undefined` only.

```ts
const user: { address?: { city?: string } } | null = null;
user?.address?.city; // undefined, without reading address
const obj: { method?: () => void } = {};
obj.method?.(); // skips the call when method is missing
```

A `?.` that short-circuits stops the whole chain, not just its segment. `??=`
writes on `null` or `undefined` only: a `0` already there stays intact.

## Indices and fields

```ts
const xs: number[] = [1, 2];
const first = xs[0]; // number | undefined with noUncheckedIndexedAccess

class Box {
	value: number; // error: neither initialised nor assigned in the constructor
}
class Cache {
	private data!: Map<string, string>; // ! : the compiler stops checking
}
```

An index can be out of range: the flag adds `undefined` to every indexed access,
not to `for..of`. `strictPropertyInitialization` requires an initialiser or a
constructor assignment, and its analysis stays local: an assignment done in a
method called from the constructor does not count. `!` is a promise — if nothing
assigns before the read, the instance carries `undefined` under a `number` type.

## `exactOptionalPropertyTypes`

```ts
interface Options {
	timeout?: number;
}
const absent: Options = {};
const written: Options = { timeout: undefined }; // error with the flag
```

The flag separates two things that differ at runtime: a key that is absent, and a
key present with the value `undefined`. `'timeout' in written` is `true`,
`'timeout' in absent` is `false`. Without the flag both shapes are written the
same way, and `Object.keys` still diverges.

## `JSON.parse` and `unknown`

```ts
const raw = '{"user":{"name":"ada"}}';
const data = JSON.parse(raw); // any: no check left
const safe: unknown = JSON.parse(raw); // unknown: a test is required
const name = (safe as { name: string }).name; // a cast, not a validation
```

`JSON.parse` returns `any`: every access compiles, including `data.user.name` on
a response with no `user`. Annotating `unknown` forces the test — `typeof`, a
schema — and that is the only place in the code that protects you from a wrong
input. A cast does not replace that test, it removes it.
