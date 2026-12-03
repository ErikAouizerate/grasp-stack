# Promises and async

A promise does not run: it registers a callback. What the code does before the
first `await`, what goes into a microtask and what a `try` can really catch is
read in the order of the turn, not in the order of the lines.

## The order of one turn

```js
setTimeout(() => log('t'), 0);
Promise.resolve().then(() => log('p'));
log('s');
// s p t
```

| Queue | Content | Drained when |
|---|---|---|
| stack | the synchronous body | right away |
| microtasks | `then`, `catch`, `finally`, `queueMicrotask` | at the end of the turn |
| macrotasks | `setTimeout`, `setInterval`, I/O | next turn |

Every microtask runs before the first macrotask: a `then` written after a
`setTimeout(..., 0)` still runs before the timer.

In Node, `process.nextTick` has its own queue, drained before promises — except
at the root of an ES module, where the module body is already a microtask.

## `async`: a wrapper, not an engine

```js
async function f() { return 1; }
f() instanceof Promise;   // true
f() === 1;                // false

f().then((v) => log(v));  // 1, on the next turn
```

An `async` function body runs synchronously until the first `await`:

```js
async function g() { log('a'); await 1; log('b'); }
g(); log('c');            // a c b
```

`await` yields even on a non-promise: it always adds one microtask, so one line
of delay.

## `try` and `return`

```js
async function inner() { throw new Error('x'); }

async function withoutAwait() { try { return inner(); } catch { return 'caught'; } }
withoutAwait();            // rejected promise: the catch saw nothing

async function withAwait() { try { return await inner(); } catch { return 'caught'; } }
withAwait();               // promise resolved with 'caught'
```

| Form | Does the `catch` catch it? |
|---|---|
| `return inner()` | no, the rejection stays in the returned promise |
| `return await inner()` | yes |
| `inner().catch(...)` | yes, inside the callback |

## Chains and values

```js
const p = Promise.resolve(1);
p.then((v) => v + 1).then((v) => log(v));   // 2
p.then((v) => log(v));                      // 1, before the 2
p.then(() => { Promise.resolve(2); })       // undefined: missing return
  .then((v) => log(v));
```

`then` returns a fresh promise on every call: two `then` on the same promise form
two chains, and the short link runs before the long one. A callback with no
`return` passes `undefined` on.

## Combining

| Call | On a rejection |
|---|---|
| `Promise.all([...])` | rejects on the first failure, the others keep running |
| `Promise.allSettled([...])` | resolves with one status per entry |
| `Promise.race([...])` | follows the first settlement; `[]` never settles |
| `Promise.any([...])` | resolves on the first success, rejects only if all fail |

A non-promise value counts as already resolved: `race([1, slow])` yields `1`. An
`async` function that returns a thenable adopts it instead of handing it back:
its `then` is called and its value becomes the result.
