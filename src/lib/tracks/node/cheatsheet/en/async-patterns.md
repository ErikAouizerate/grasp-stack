# Promises and async

A promise is a future value, not a thread. Nothing runs in parallel: two tasks
"in flight" make progress through microtasks, one after the other. `await` does
not compute faster, it frees the thread while waiting.

## `await` yields

```js
async function f() {
  console.log(1);
  await null; // the rest resumes in a microtask
  console.log(2);
}
f();
console.log(3);
// 1, 3, 2
```

Waiting on a bare value is enough: the synchronous body of `f` stops at the
`await`, and the rest resumes after the code that follows the call.

## Sequential or parallel

| Form | Three 30 ms tasks | What happens |
|---|---|---|
| `for (const t of tasks) await t()` | about 90 ms | one task at a time |
| `await Promise.all(tasks.map((t) => t()))` | about 30 ms | all three start, then the wait |
| `tasks.forEach(async (t) => await t())` | returns at once | nothing is awaited |

`forEach` ignores the promise the callback returns: the loop ends before the
tasks do, and a late failure becomes an unhandled rejection. A `map` over an
`async` callback returns an array of promises, not an array of values.

## The four tools

| Tool | Settles when | Rejects? |
|---|---|---|
| `Promise.all` | all fulfilled | on the first rejection |
| `Promise.allSettled` | all settled, fulfilled or rejected | never |
| `Promise.race` | the first settled, fulfilled or rejected | if it is a rejection |
| `Promise.any` | the first fulfilled | `AggregateError` if all reject |

Results keep the argument order, not the completion order. `all([])` fulfils
immediately with `[]`; `race([])` never settles, no promise can win.

None of the four cancels anything: `all` rejects on the first failure but the
other tasks keep running, and `race` lets its loser run to the end.

## The `try` must contain the `await`

```js
// wrong: the catch never sees the rejection
async function load() {
  try {
    return charge(); // the promise leaves the try before it rejects
  } catch {
    return null;
  }
}

// right: return await keeps the rejection inside the try
async function load() {
  try {
    return await charge();
  } catch {
    return null;
  }
}
```

An `async` call that is not awaited throws nothing: its rejection goes to the
unhandled rejection queue, out of reach of the `try` around it.

## Unhandled rejections

By default, a rejection nobody caught prints the stack and exits the process
with code 1, without letting the timers already armed run. Attaching a listener
replaces that default: the process survives, and marking the failure is on you.

```js
process.on('unhandledRejection', (reason) => {
  console.error(reason);
  process.exitCode = 1; // without this the script exits with 0
});
```

## Cancelling with an `AbortSignal`

```js
const controller = new AbortController();
const { signal } = controller;
signal.aborted; // false
controller.abort(); // true, and the 'abort' event is emitted
```

`AbortSignal.timeout(ms)` returns a signal armed on a detached timer, whose
`reason` is a `DOMException` named `TimeoutError`. `AbortSignal.any([a, b])`
follows several signals at once.

Nothing is cancelled by magic: a promise already fulfilled stays fulfilled, and
`abort` is only a flag plus an event. The task's loop has to read
`signal.aborted` or listen for `abort`.

```js
import { setTimeout as sleep } from 'node:timers/promises';
await sleep(1_000, undefined, { signal }); // AbortError on cancel
```

## Two reflexes that save a loop

```js
const { promise, resolve, reject } = Promise.withResolvers(); // Node 22+
```

`withResolvers` pulls the promise out of an executor when it has to be held from
the outside. And for a batch of tasks, `allSettled` returns one entry per
promise (`status`, then `value` or `reason`): failures are sorted out afterwards,
never on the first rejection.
