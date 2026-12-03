# Streams

A stream is a sequence of chunks arriving over time, not an array you index.
The same contract serves a file, a socket, `stdout` and an HTTP response; only
the mode and the speed of the consumer change.

## Four classes, one contract

| Class | Role | What you write |
|---|---|---|
| `Readable` | produces | `push(chunk)`, `push(null)` to end |
| `Writable` | consumes | `write(chunk)`, `end()` |
| `Transform` | reads then writes | `transform(chunk, enc, cb)` |
| `PassThrough` | passes through untouched | nothing, it is there to observe |

A home-made stream is built from the class options:
`new Readable({ read() {} })` produces, `new Writable({ write() {} })` consumes.

## The mode decides what a chunk is

In byte mode a chunk is a `Buffer` or a string; in `objectMode` it is any value,
counted as one unit. The buffer cap follows the mode.

| Mode | Default `highWaterMark` | What it counts |
|---|---|---|
| bytes | 65 536 | bytes |
| `objectMode` | 16 | objects |

```js
import { Readable } from 'node:stream';

Readable.from(['ab', 'cd']);   // objectMode: two chunks, nothing concatenated
Readable.from('abc');          // a string: a single chunk, 'abc'
```

A byte-mode `Writable` refuses the rest: `write(1)` throws
`ERR_INVALID_ARG_TYPE` synchronously, and `objectMode: true` is what allows
numbers or objects.

## Reading: the async loop

```js
let text = '';
for await (const chunk of source) text += chunk;
```

A `Readable` is an async iterable: `for await` waits on every chunk and leaves
on its own at end of stream, without listening to `data` or `end`. Leaving
through `break` closes the stream — the iterator calls `destroy()` — and
`source.iterator({ destroyOnReturn: false })` is the variant that keeps it open.

`setEncoding('utf8')` turns the chunks into strings and installs a
`StringDecoder`: a character split across two chunks is assembled instead of
arriving in two halves.

## Writing: `false` is not a loss

```js
if (!sink.write(chunk)) await once(sink, 'drain');
```

`write` returns `false` as soon as the buffered size reaches `highWaterMark`,
and the chunk still enters the queue: it is an invitation to wait for `drain`,
not a rejection. `pipe` already applies that rule — it pauses the source on
`false` and resumes it on `drain`.

After `end()`, a `write` returns `false` and the stream emits
`ERR_STREAM_WRITE_AFTER_END` as an event: with no `error` listener, the process
dies there.

## `pipeline`: the version that stops

```js
import { pipeline } from 'node:stream/promises';

await pipeline(source, transform, sink);
```

`pipeline` chains, waits for the end and destroys every stream of the chain as
soon as one link fails. A `.pipe()` only connects: the error stays on the failing
link, the destination receives nothing more and never finishes.

An async generator function replaces a `Transform` without building one:

```js
await pipeline(
  Readable.from(chunks),
  async function* (source) {
    for await (const chunk of source) yield `${chunk}!`;
  },
  sink
);
```

An `AbortController` attaches to the chain: `pipeline(source, sink, { signal })`
rejects with an `AbortError` of code `ABORT_ERR` and destroys the streams.

## `finished` watches, it does not act

```js
import { finished } from 'node:stream/promises';

await finished(sink);
```

`finished` resolves when the stream has finished its work — `finish` when
writing, `end` when reading — and rejects on the first error. It never calls
`end()` for you.

## The traps

- `.pipe()` is not `pipeline()`: with no error handling, the chain stays open
  and never finishes.
- `data` and `for await` are two reading modes: attaching `data` switches the
  stream to flowing mode (`readableFlowing` was `null`, it becomes `true`).
- a chunk is not a record: in byte mode the boundary falls where the buffer was
  filled, not where the meaning stops.
- `write` after `end` is an emitted error, not an exception: it kills the
  process when nobody listens.
