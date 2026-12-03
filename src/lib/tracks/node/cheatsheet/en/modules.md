# Modules

One file, one module, one graph. Node loads that graph once, in an order that
follows the `import` declarations and not their position in the file. Two
systems live side by side: ESM, the standard, and CommonJS, the historical one.

## What decides the loading system

| File | Without `"type"` | With `"type": "module"` |
|---|---|---|
| `x.js` | CommonJS | ESM |
| `x.mjs` | ESM | ESM |
| `x.cjs` | CommonJS | CommonJS |

The `type` field is read from the nearest `package.json`: one folder can hold
both systems, separated by the extension.

## Two sets of globals

| In ESM | In CommonJS |
|---|---|
| no `require`, no `module`, no `exports` | `require`, `module`, `exports`, `__filename`, `__dirname` |
| `import.meta.url`, `import.meta.dirname`, `import.meta.filename` | no equivalent: `path.join(__dirname, …)` |

```js
// ESM: require does not exist, the loader gets rebuilt
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const pkg = require('./package.json');   // like CommonJS
console.log(__dirname);                  // ReferenceError
```

`createRequire` is the only serious door: resolution starts from the URL passed
in, and the CommonJS module it returns follows its own cache.

## The import forms

| Form | What it binds | Worth knowing |
|---|---|---|
| `import x from './m.js'` | the `default` binding | no braces, so it is `default` |
| `import { x } from './m.js'` | the named export `x` | the exported name, exactly |
| `import * as ns` | the namespace object | non-extensible, no implicit `default` |
| `import './m.js'` | nothing | the body runs anyway |
| `import('./m.js')` | a promise | loaded on demand |
| `export * from './m.js'` | the named exports | `default` stays behind |
| `export { default } from './m.js'` | the renamed `default` | the only way to re-export it |

## Hoisted, then evaluated once

```js
console.log('a');
import './setup.js';   // setup.js logs 'setup'
// output: setup, then a
```

`import` declarations are hoisted to the top of the module: the whole graph is
evaluated before the first statement of the body. A module is evaluated once,
however many paths reach it, and two `import()` of the same file hand back the
same namespace object.

## A live binding, read-only

```js
// counter.js
export let count = 0;
export const inc = () => count++;

// main.js
import { count, inc } from './counter.js';
inc();
count;      // 1 — the current value
count = 9;  // TypeError: Assignment to constant variable.
```

The importer reads the current value; it cannot write it. A cycle between two
modules makes it visible: reading a `const` that is not initialized yet raises
`ReferenceError: Cannot access 'x' before initialization`, where CommonJS would
hand back `undefined`.

## Interop: ESM can import CommonJS

```js
import pkg from './legacy.cjs';        // default = module.exports
import { readFile } from './legacy.cjs'; // name detected by static analysis
```

`module.exports` becomes the `default`. Named exports are detected by static
analysis of the source: a name absent from `module.exports` is a link-time
`SyntaxError`, not an `undefined`.

## JSON and subpaths

```js
import data from './package.json' with { type: 'json' };  // mandatory since Node 22
```

```json
{ "exports": { ".": "./main.js" } }
```

`exports` closes the package: `require('pkg/lib/util.js')` raises
`ERR_PACKAGE_PATH_NOT_EXPORTED` when the subpath is not declared. `main`, on the
other hand, let any file in the folder through.

## Top-level await

An ES module can `await` at its top level; its importers wait until it is fully
evaluated, which CommonJS cannot do. That is what makes
`const db = await connect();` possible in a startup file.
