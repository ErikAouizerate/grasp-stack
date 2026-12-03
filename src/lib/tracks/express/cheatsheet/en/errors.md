# Errors

Express has a second path through the stack: the error one. It only crosses
four-argument handlers, in declaration order, and ends on the default handler
when nobody answers.

## The signature does the job

```js
app.get('/x', (req, res) => { /* … */ });                          // middleware
app.use((err, req, res, next) => res.status(500).json({ … }));    // error
```

| Form | Arity | Express calls it as |
|---|---|---|
| `(req, res, next)` | 3 | an ordinary middleware |
| `(err, req, res, next)` | 4 | an error handler |
| `(err, req, res)` | 3 | `(req, res, next)`: `err` receives `req` |
| `(err, req, res, next = () => {})` | 3 | an ordinary middleware |

Express reads `fn.length`: a default value does not count, so a `next` with a
default turns the error handler into a middleware and the error goes to the
default handler.

## What becomes an error

- `next(value)`, except `'route'` and `'router'` — a string works as an error
  too;
- an exception thrown inside a handler: Express calls handlers inside a `try`;
- a promise rejected by an `async` handler (Express 5; Express 4 left the request
  hanging);
- an invalid JSON body seen by `express.json()`: `400`, `err.status` is 400,
  `err.type` is `entity.parse.failed`.

```js
app.get('/fail', async () => {
  throw new Error('boom');   // becomes next(err) on its own
});
```

## Order decides

An error handler only sees errors from the layers declared **after** it: declared
before the route that throws, it is never reached and the client gets a 500.

```js
app.get('/x', h);
app.use((err, req, res, next) => res.status(400).json({ error: err.message }));
```

On the error path, everything without four parameters is skipped: the current
route, its remaining handlers, the middlewares after it.

## Delegating

| Move | Where the error goes |
|---|---|
| `next(err)` | the next error handler |
| `throw` inside an error handler | the next error handler |
| `next(err)` with no other handler | the default handler |
| `next('router')` | out of the router, error erased |

An error handler that neither answers nor calls `next()` leaves the request open:
the only case where the client gets nothing.

## The default handler

With no error handler, Express finishes on its own:

- status 500, or `err.status` / `err.statusCode` when it sits between 400 and 599;
- the stack in the HTML body, outside production;
- when the headers have already left, the connection is cut instead of a second
  response being written.

## Response already sent

```js
app.get('/x', (req, res, next) => {
  res.status(202).send('queued');
  next(new Error('late'));        // too late to write
});
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(500).json({ error: err.message });
});
```

The client keeps the `202` and `queued`. `res.headersSent` is the only judge: a
second write throws `ERR_HTTP_HEADERS_SENT`, and that error replaces the first
one. The same `res` crosses both paths, so `res.locals` written before the
failure is still readable inside the error handler.
