# Event loop

One thread, one loop, queues. Node runs the synchronous code to the end, then
goes back over its pending callbacks, then starts again. What surprises is
almost never the loop: it is the order in which it comes back.

## The phases of a turn

| Phase | What runs there | Worth knowing |
|---|---|---|
| `timers` | the expired `setTimeout` and `setInterval` | millisecond precision, no better |
| `poll` | the ready I/O, and the wait when there is none | blocks the thread, burns no CPU |
| `check` | the `setImmediate` callbacks | right after `poll` |
| `close` | the closing handles | last pass of the turn |

Phases say *when* a callback may run. They do not say what jumps the queue:
between two callbacks — not only between two phases — Node drains the
`process.nextTick` queue, then the microtask queue (`then`, `queueMicrotask`,
resumption after an `await`).

## Two queues before any callback

```js
setImmediate(() => {
  process.nextTick(() => console.log('tick'));
  Promise.resolve().then(() => console.log('promise'));
  queueMicrotask(() => console.log('micro'));
});
// tick, promise, micro
```

`process.nextTick` has nothing to do with `setTimeout(fn, 0)`: its queue drains
first, before the microtasks, and until it is empty. A `nextTick` recursion
therefore starves promises, timers and I/O all at once.

The order inverts when the tick is queued from a microtask: the microtask queue
then finishes its round before it.

```js
Promise.resolve().then(() => {
  console.log('promise');
  process.nextTick(() => console.log('nextTick'));
});
Promise.resolve().then(() => console.log('after'));
// promise, after, nextTick
```

## `setImmediate` versus `setTimeout(0)`

| Context | Order |
|---|---|
| inside an I/O callback | `setImmediate` always runs before `setTimeout(fn, 0)` |
| while a module loads | no order is guaranteed |

`setTimeout(fn, 0)` does not mean "now": the delay is a minimum, `0` is clamped
to 1 ms, and past 2 147 483 647 ms Node clamps the delay back to 1 ms with a
`TimeoutOverflowWarning`.

A timer never preempts the code already running. A `setInterval(fn, 10)` whose
`fn` blocks for 40 ms chains its rounds without a pause, never two at once, and
catches up on nothing: the loop keeps no round in reserve.

## What blocks everything

```js
app.get('/hash', (req, res) => {
  res.send(scryptSync(req.query.password, 64)); // 200 ms of synchronous work
});
```

The libuv pool only serves I/O: during that computation, no timer, no request,
no microtask gets through. For CPU work, `worker_threads` or a child process; to
wait, the asynchronous variant of the function.

A promise chain that reschedules itself forever never yields: the microtask
queue never empties, so the `timers` phase never arrives and `setTimeout` stops
running. A `while (true)` blocks the same way, burning the CPU instead of
filling memory.

## The `poll` phase waits

With nothing to do, `poll` blocks the thread on the system call until the next
event or the deadline of the nearest timer. That is why an idle server costs
nothing, and why a distant timer does not cost a loop spinning on nothing.

## Keeping the process alive

```js
const timer = setTimeout(() => {}, 60_000);
timer.unref(); // armed, but holds the process back no longer
```

A referenced handle keeps the process alive; `unref()` removes it from that
count and `ref()` puts it back. That is how a periodic task runs without
stopping a script from ending. `AbortSignal.timeout(ms)` arms on an already
detached timer: it does not keep the process alive.

## The orders worth knowing

| Code | Order |
|---|---|
| `console.log`, `.then`, `setTimeout(fn, 0)` | synchronous, microtask, timer |
| `.then` and `nextTick` in a callback | `nextTick`, then microtasks |
| `nextTick` queued from a `.then` | every microtask, then the tick |
| two `setImmediate`, the first queues a `.then` | first, microtask, second |

An `await` yields even on a bare value: the rest of the function resumes in a
microtask, after the synchronous code that follows the call. None of this can be
guessed by reading; an array and `console.log` answer in one second.
