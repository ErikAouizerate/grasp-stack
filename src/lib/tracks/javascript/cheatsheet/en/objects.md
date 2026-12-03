# Objects

An object is a table of string keys, stored in a precise order and sitting on a
prototype. Reading code means knowing which key really exists, in which order it comes
out, and whether two variables name the same object.

## Keys are always strings

| Syntax | Stored key | Access |
|---|---|---|
| `{ a: 1 }` | `'a'` | `o.a`, `o['a']` |
| `{ 1: 'x' }` | `'1'` | `o[1]`, `o['1']` |
| `{ [NaN]: 1 }` | `'NaN'` | `o[NaN]`, `o['NaN']` |
| `{ [key]: 1 }` | the value of `key` | computed at creation |
| `{ [sym]: 1 }` | a symbol | `o[sym]`, never in `Object.keys` |

A computed key is written between brackets: `{ [name]: value }`. A symbol appears
neither in `Object.keys`, nor in `for...in`, nor in `JSON.stringify`: only
`Object.getOwnPropertySymbols` finds it.

## Iteration order

“Integer” keys come first, sorted by value; the others keep their insertion order.
Deleting a key and adding it back sends it to the end.

```js
const o = { b: 1, a: 2 };
delete o.b;
o.b = 3;
Object.keys(o); // ['a', 'b']
```

`Object.keys`, `Object.values`, `Object.entries`, `JSON.stringify` and `for...in`
all follow that order.

## Copying: one layer only

```js
const source = { a: 1, nested: { v: 1 } };

const spread = { ...source }; // shallow copy
const target = Object.assign({}, source); // same, more verbose
source.nested.v = 2;
spread.nested.v; // 2 — the reference is shared
target.nested.v; // 2 as well
```

`Object.assign(target, ...sources)` writes into its target and **returns the
target**: `Object.assign(a, b)` changes `a`. Spread and `Object.assign` copy own
enumerable properties only: a getter becomes a plain value, an
`enumerable: false` property disappears.

| Need | Syntax |
|---|---|
| one-layer copy | `{ ...o }` |
| copy into an existing object | `Object.assign(target, o)` |
| own keys, non-enumerable included | `Object.getOwnPropertyNames(o)` |
| symbols | `Object.getOwnPropertySymbols(o)` |

## Reading a key

| Need | Syntax | Trap avoided |
|---|---|---|
| is the key own? | `Object.hasOwn(o, 1)` | `1 in o` walks the prototype |
| is the value set? | `o.a !== undefined` | confuses a missing key with a key set to `undefined` |
| walk a path | `o?.a?.b` | `o?.a.b` throws when `a` is `null` |
| fallback value | `o.a ?? 0` | `o.a \|\| 0` overrides `0`, `''` and `false` |

`delete o.a` removes the key; `o.a = undefined` keeps it and lets it count in
`Object.keys`. Both make `o.a === undefined`.

## Counting and enumerating

```js
const o = { a: 1, b: 2 };
Object.keys(o); // ['a', 'b']
Object.values(o); // [1, 2]
Object.entries(o); // [['a', 1], ['b', 2]]
Object.keys(o).length; // 2 — own keys only
```

`Object.keys` returns own enumerable keys only; `for...in` adds the inherited ones.
An object built on a prototype therefore counts more keys than it owns.

## Building

```js
const o = { a: 1 };
const key = 'id';
const copy = { ...o, [key]: 42, extra: true }; // { a: 1, id: 42, extra: true }

Object.fromEntries([
	['a', 1],
	['b', 2]
]); // { a: 1, b: 2 }
Object.entries(o).map(([k, v]) => [v, k]); // [[1, 'a']] — swapped pairs
```

`Object.fromEntries` rebuilds an object from pairs: it is the tool for transforming
keys without mutating the source.

## JSON is not a clone

```js
const o = { d: new Date(0), f() {}, n: NaN, u: undefined };
JSON.stringify(o); // '{"d":"1970-01-01T00:00:00.000Z","n":null}'
```

A `JSON` round trip loses dates (an ISO string), functions and `undefined` (the keys
vanish), and turns `NaN` and `Infinity` into `null`. It does not replace a deep copy
written by hand.

## Freezing is not freezing the core

```js
const o = Object.freeze({ inner: { v: 1 } });
o.inner.v = 2; // 2 — the nested object is not frozen
Object.isFrozen(o); // true
```

`Object.freeze` freezes first-level properties; `Object.seal` forbids adding and
deleting but still allows rewriting an existing property. In strict mode, writing to
a frozen property throws a `TypeError`; in non-strict mode the write is silently
ignored — the value changes in neither case.
