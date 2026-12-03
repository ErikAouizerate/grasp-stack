# Modules

One file, one module; one graph, shared bindings. What `import` brings back is
not a copy but a live link, read-only, evaluated once.

## The import forms

| Form | What it binds | Worth knowing |
|---|---|---|
| `import x from './m.mjs'` | the `default` binding | no braces, so it is `default` |
| `import { x } from './m.mjs'` | the named export `x` | the exported name, exactly |
| `import { x as y }` | a renamed export | `y` only exists on the importer side |
| `import * as ns` | the namespace object | non-extensible, no prototype |
| `import './m.mjs'` | nothing | the body runs anyway |
| `import('./m.mjs')` | a promise | loaded on demand |

## A live binding, read-only

```js
// counter.mjs
export let count = 0;
export const inc = () => count++;

// main.mjs
import { count, inc } from './counter.mjs';
inc();
count;      // 1 — the current value, not the import snapshot
count = 9;  // TypeError: Assignment to constant variable.
```

The importer cannot write the binding; only the exporter does, through an
exported function. Nothing is copied at import time: the read follows the value.

## `default` is a name like any other

| Writing | What it creates | How to import it |
|---|---|---|
| `export default function greet() {}` | a `default` binding | `import greet from` |
| `export default 42` | a `default` binding | `import { default as answer }` |
| `export * from './m.mjs'` | the named exports | `default` stays behind |

`import { greet }` on a module that only exports a `default` throws a
`SyntaxError`: the exported name is `default`, not the function’s name.

## Evaluation: hoisted, once

```js
// main.mjs
console.log('start');
import './setup.mjs';   // setup.mjs logs 'setup'
```

Output: `setup` then `start`. `import` declarations are hoisted and the imported
module is evaluated before the importer’s code, even when written lower down.
A module body runs once, however many importers there are: the graph hands the
same namespace to everyone.

## The namespace object

```js
import * as ns from './counter.mjs';
ns.count;                // 0
ns.count = 5;            // TypeError: Cannot assign to read only property
Object.isExtensible(ns); // false
Object.isFrozen(ns);     // false — the descriptors report writable: true
```

The namespace has no prototype (`Object.getPrototypeOf(ns)` is `null`) and
refuses every write. `Object.isFrozen` answers `false`: a live binding must stay
`writable` in its descriptor, even though the write throws.

## Dynamic `import()`

```js
const module = await import('./heavy.mjs');  // a promise, resolving to the namespace
if (production) await import('./prod.mjs');  // conditional, legal
```

`import()` is an expression: inside a block, inside a function, behind an `if`.
It never throws synchronously — a missing file is a **rejection**, which a
surrounding `try`/`catch` does not catch; you need `await`.

## ESM, CommonJS, and who decides

| File | Loaded as | `import` | `require` |
|---|---|---|---|
| `x.mjs` | ESM, always | yes | yes, through the namespace |
| `x.cjs` | CommonJS, always | no | yes |
| `x.js` + `"type": "module"` | ESM | yes | yes |
| `x.js` + `"type": "commonjs"` | CommonJS | no | yes |
| `x.js` without `type` | syntax decides | yes, with a warning | yes |

Under `type: "commonjs"`, an `import` in a `.js` file is a `SyntaxError`, and so
is a top-level `await`: both are ESM module syntax. With no `type` field, Node 24
detects the syntax and re-runs the file as ESM.

## Interop in both directions

```js
// lib.cjs
module.exports = { name: 'tool' };

// main.mjs — the default IS module.exports, with no wrapper
import lib from './lib.cjs';
lib.name;   // 'tool'

// main.cjs — require of an ESM returns the namespace
const answer = require('./answer.mjs');  // export default 42
answer.default;   // 42
```

A named import from a `.cjs` file only works when Node detects the name:
`exports.name = 'tool'` yes, `module.exports = { name: 'tool' }` no.

## `import.meta` and cycles

```js
import.meta.url;       // 'file:///app/src/main.mjs' — a URL, not a path
import.meta.dirname;   // '/app/src' — the ESM counterpart of __dirname
__dirname;             // ReferenceError: it does not exist in ESM
```

A circular import is allowed, but a binding is only initialised when its
`export` runs. Read too early, it sits in the temporal dead zone:

```js
// b.mjs
import { a } from './a.mjs';
export const b = 'b' + a;  // ReferenceError: Cannot access 'a' before initialization
```
