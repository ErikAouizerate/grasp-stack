# Enums and namespaces

An `enum` is the only TypeScript construct that produces code where the others
erase annotations. That is what makes it handy, and what forces a transform:
node refuses to load it in strip mode.

## What a numeric enum emits

```ts
enum Tone {
	Low,
	High
}
console.log(Tone.High); // 1
console.log(Tone[1]); // 'High' — reverse mapping
console.log(Object.keys(Tone)); // ['0', '1', 'Low', 'High']
console.log(Object.values(Tone)); // ['Low', 'High', 0, 1]
```

With no written value, the first member is 0 and each next one increments. The
increment starts from the last written numeric value: in an enum starting with
`Ok = 5`, the next member is 6.

## Strings and heterogeneous enums

```ts
enum Status {
	Idle = 'idle'
}
Object.keys(Status); // ['Idle'] — no reverse key
enum Mixed {
	No = 0,
	Yes = 'yes'
}
Object.keys(Mixed); // ['0', 'No', 'Yes'] — partial mapping
```

A string enum emits the forward direction only: `Status[0]` does not exist,
there is no numeric index. A heterogeneous enum compiles, but only its numeric
members get a reverse key.

| Written | Emitted |
|---|---|
| `enum Tone { Low, High }` | both directions |
| `enum Status { Idle = 'idle' }` | the forward one only |
| `enum Mixed { No = 0, Yes = 'yes' }` | the reverse one for `0` alone |

## The name is a type and a value

```ts
let tone: Tone = Tone.Low; // the value holds the object
const high: Tone = 1; // accepted: 1 is a member's value
const count: number = Tone.High; // accepted the other way round
```

An enum name means two things: the value holding the emitted object, and a union
type of its members. Since TypeScript 5.0 every enum is a union: writing a value
that is no member is an error. A numeric member is compatible with `number`; a
string member is not compatible with `string`, you write `Status.Idle`.

## `const enum`

```ts
const enum Size {
	Small = 1,
	Large = 2
}
```

With `tsc`, every use is replaced by the value: no object is emitted, no import
survives — hence the clash with `isolatedModules`, which compiles one file at a
time. Node inlines nothing: in transform mode it emits an ordinary enum, in strip
mode it refuses the syntax.

## `namespace`

```ts
namespace Util {
	export const x = 1;
}
console.log(Util.x); // 1
```

A namespace compiles to a self-calling function that puts its exports on an
object. It is not a module: no import, no ES export, no isolated scope. It was
the way to group things before modules; it is of no use today.

## The mode decides

| Syntax | strip | transform |
|---|---|---|
| `enum` | refused | object emitted |
| `const enum` | refused | object emitted, not inlined |
| `namespace` | refused | IIFE |
| literal union | erased | erased |

Under node, `enum`, `namespace` and parameter properties need
`--experimental-transform-types`: in strip mode, loading raises
`ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`. Inlining a `const enum` needs a
compilation that sees every file, hence `tsc`, and `erasableSyntaxOnly` forbids
those constructs — the setting to pick for portable code.

## Literal unions

```ts
const TONES = ['low', 'high'] as const;
type Tone = (typeof TONES)[number]; // 'low' | 'high'
const tone: Tone = 'low';
```

The union is erased: zero byte emitted, no reverse mapping to filter out. The
enum exists at runtime, which serves exactly one purpose — iterating its values —
at the price of an `Object.values` that also returns the names.
