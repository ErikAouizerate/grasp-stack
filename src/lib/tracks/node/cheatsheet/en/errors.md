# Errors

`throw` accepts any value, `catch` receives exactly what was thrown. Node adds
the shape of an `Error`, diagnostic codes and an exit rule for unhandled
rejections.

## What a `throw` carries

| Thrown | `instanceof Error` | `String(...)` |
|---|---|---|
| `new Error("boom")` | yes | `Error: boom` |
| `new HttpError("404")` | yes, subclass | `Error: 404` |
| `"boom"` | no | `boom` |
| `{ code: "E1" }` | no | `[object Object]` |

`catch` filters nothing and converts nothing. `thrown.message` on a string is
`undefined`: a service normalises at the boundary, once, with
`thrown instanceof Error ? thrown : new Error("non-error thrown", { cause: thrown })`,
rather than in every `catch`.

## The shape of an `Error`

| Property | Status | Consequence |
|---|---|---|
| `message` | own, non-enumerable | `Object.keys` skips it |
| `stack` | own, non-enumerable | `JSON.stringify` gives `{}` |
| `name` | inherited from the prototype | reads `Error`, even on a subclass |
| `cause` | own, enumerable | only when the option is passed |

```js
const error = new Error('boom');
Object.keys(error);          // []
JSON.stringify(error);       // {}
error.stack.split('\n')[0];  // 'Error: boom'
error.name = 'BoomError';
error.stack.split('\n')[0];  // 'BoomError: boom'
```

The first line of `stack` is formatted on read, with the current `name`: setting
`this.name` after `super()` is enough to rename the stack.

## A subclass of `Error`

```js
class HttpError extends Error {
  constructor(message, options) {
    super(message, options);   // super() first: this does not exist before
    this.name = 'HttpError';
  }
}

new HttpError('404').name;   // 'HttpError' — written by hand, otherwise 'Error'
```

Writing `this.message = …` before `super(message)` throws
`ReferenceError: Must call super constructor … before accessing 'this'`.

## Two families of codes

| Family | Examples | Origin |
|---|---|---|
| POSIX | `ENOENT`, `EACCES`, `EISDIR`, `ENOTDIR` | `fs`, `net`: the OS answered |
| Node | `ERR_INVALID_ARG_TYPE`, `ERR_ASSERTION`, `ERR_REQUIRE_ASYNC_MODULE` | the API or the argument |

On `ENOENT` the error also carries `errno` (`-2`, the kernel number) and
`syscall` (`'open'`). And `await readFile(1)` rejects a `TypeError` whose `code`
is `ERR_INVALID_ARG_TYPE`: the error type says who raised it, the `code` says
what to fix.

## `try`/`catch` around an `await`

A rejection is only catchable once awaited inside the `try`:

```js
try {
  save();              // async, not awaited: the catch never sees the rejection
} catch {
  // never runs; the unhandled rejection ends Node with code 1
}

try {
  return await load(); // the rejection enters the catch
} catch (error) {
  // here
}
```

A `return promise` without `await` leaves the `try` before the rejection: that is
the difference between `return` and `return await`, and it decides who sees the
error. Two more traps, both silent:

- a `return` inside a `finally` ends the function and **discards the in-flight
  exception**; nothing signals it to the caller;
- an unhandled rejection is not ignored: `--unhandled-rejections=throw` is the
  default, the process stops with code 1.

## Wrapping an error

```js
try {
  await readFile(path, 'utf8');
} catch (error) {
  throw new Error(`could not load ${path}`, { cause: error });
}
```

Without `{ cause }` the fresh `throw` starts a new stack and the origin is lost.
`cause` accepts any value: the walk therefore tests `instanceof Error` at every
step (`for (let c = error; c instanceof Error; c = c.cause)`).
`console.log` of an error prints the cause under `[cause]`; the full chain is
walked by hand.

## The stack

`error.stack` is captured at construction and formatted on read. V8 keeps the
async stack: an error raised inside an `async` function still carries the frame
of the caller that awaited it (`at inner …` then `at outer …`).
