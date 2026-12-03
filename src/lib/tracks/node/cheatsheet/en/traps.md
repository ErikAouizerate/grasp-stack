# Traps

The traps on this page survive a careful read: the result looks right, it runs,
and it is wrong somewhere else.

## `console.log` does not print JSON

| Value | `console.log` | `JSON.stringify` |
|---|---|---|
| `new Error("x")` | `Error: x` then the stack | `{}` |
| `{ a: 1 }` in a cycle | `[Circular *1]` | `TypeError` |
| `{ a: { b: { c: { d: 1 } } } }` | `{ a: { b: { c: [Object] } } }` | complete |
| `new Map([["a", 1]])` | `Map(1) { 'a' => 1 }` | `{}` |

`console.log` goes through `util.inspect`: two levels of descent by default,
`[Object]` beyond, `[Circular *1]` on a cycle, and the whole stack for an
`Error`. `inspect(value, { depth: null })` unfolds everything, `{ compact: false }`
puts one property per line.

## The output that gets lost

`process.exit(code)` does not return: it cuts the process, buffers included. The
code the shell reads can therefore arrive before the output.

| Destination | Write of `stdout` | `process.exit` right after |
|---|---|---|
| file | synchronous (Linux) | the output arrives |
| pipe (`| tee`) | asynchronous | truncated output |

```js
console.log(big);        // pipe: the write is in flight
process.exit(0);         // it is lost

console.log(big);
process.exitCode = 0;    // the loop drains, then Node exits
```

An `'exit'` handler only does synchronous work: the event loop no longer runs, so
an `await` inside that handler is never resumed. `'beforeExit'` runs when the
loop drains and does accept asynchronous work — but it is not emitted after a
`process.exit()`.

## `existsSync`

`existsSync` answers "this path exists", not "this is a file", and turns every
error into `false`:

| Call | Returns | Why |
|---|---|---|
| `existsSync("/tmp")` | `true` | it is a directory, and it exists |
| `existsSync("/etc/passwd/x")` | `false` | `ENOTDIR`, not an absence |
| `existsSync("a\u0000b")` | `false` | invalid path, no exception |

The `if (existsSync(p)) readFileSync(p)` pattern also leaves a window between the
check and the read, and puts an `EACCES` in the same basket as an absence. The
correct pattern reads and sorts the code:

```js
try {
  return await readFile(path, 'utf8');
} catch (error) {
  if (error.code === 'ENOENT') return null;
  throw error;   // EACCES, EISDIR, ENOTDIR: to look at, not to hide
}
```

## Copying an object does not copy it

```js
const copy = { ...config };        // one level

copy.db.host = 'b';                // config.db.host is 'b' too
```

A spread and `Object.assign` copy the references over: on a flat config it
passes, as soon as an object is nested the two copies point at the same one. Node
exposes `structuredClone` as a global, which descends into objects, arrays, `Map`,
`Set`, `Date` — and throws `DataCloneError` on a function.

## `forEach` waits for nobody

```js
[1, 2, 3].forEach(async (n) => { await save(n); });   // returns undefined
for (const n of [1, 2, 3]) await save(n);             // waits, in order
await Promise.all([1, 2, 3].map(save));               // waits, in parallel
```

`forEach` ignores the return value of its callback: the three promises float, and
the rest of the program leaves before the first save. `map` returns the promises,
`forEach` throws them away.

## A module’s folder

`__dirname` does not exist in ESM: it is `import.meta.dirname`, computed from the
module URL — a `data:` URL has no path, the value there is `undefined`.
`process.cwd()` is the launch folder, not the file’s own.

## `require` of an ESM

```js
const require = createRequire(import.meta.url);
require('./config.mjs');   // Node 24: loads the module and returns its namespace
```

An ESM graph without top-level `await` loads through `require()`; a graph that
awaits at its top level throws `ERR_REQUIRE_ASYNC_MODULE` and is only reachable
through `import()`. `ERR_REQUIRE_ESM` no longer appears in that case.

## Template literals

A template literal calls `toString`, it does not inspect and does not wait:

```js
const p = Promise.resolve(1);
`${p}`;              // '[object Promise]'
`${null}`;           // 'null'
`${undefined}`;      // 'undefined'
console.log(p);      // Promise { 1 }
```
