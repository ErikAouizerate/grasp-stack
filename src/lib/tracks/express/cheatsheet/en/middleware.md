# Middleware

An Express app is a stack of layers. A middleware is a layer that receives the
request, the response and a function to move on: it may read, write, answer, or
hand over.

## The signature

```js
app.use((req, res, next) => { /* … */ });        // ordinary layer
app.use((err, req, res, next) => { /* … */ });   // error handler
app.get('/x', (req, res, next) => { /* … */ });  // a route’s layer
```

| Form | Reached on | Role |
|---|---|---|
| `app.use(h)` | every method, every path | every request |
| `app.use('/api', h)` | `/api`, `/api/…` | prefix stripped from `req.url` |
| `app.get('/x', h)` | `GET /x` and `HEAD /x` | answers or hands over |
| `app.get('/x', a, b)` | `GET /x` | `a` then `b` inside the same route |

An `app.use` mounted on a path does not filter: it strips the prefix, lets the
layer work, and the router gives it back after `next()`.

## `next()` hands over

| Call | Effect |
|---|---|
| `next()` | the next layer of the stack |
| `next('route')` | the next route, remaining handlers of this route skipped |
| `next('router')` | out of the current router |
| `next(err)` | the error path, four-argument handlers only |
| answering without `next()` | the stack stops there |

`next()` is synchronous: what is written after it runs after the hand-over, not
after the response.

```js
app.use((req, res, next) => {
  next();
  res.locals.tag = 'late';   // the route already answered: too late
});
```

Inside an `app.use`, `next('route')` skips nothing: `'route'` is a signal only a
route interprets, the router erases it and resumes the stack.

## What a layer reads

```js
app.use('/search', (req, res, next) => {
  req.url;         // '/?q=express'  — prefix stripped
  req.baseUrl;     // '/search'
  req.originalUrl; // '/search?q=express'
  req.params;      // {} — or the parameters of the mount path
  next();          // the router gives the whole URL back to the next layer
});
```

`res.locals` is created for the response: the next layer reads it back, and it
follows `res` all the way to the error handler. `app.locals` lives with the app
and leaks between requests.

An `app.use('/u/:id', h)` captures `req.params.id` for the duration of its
layer; after `next()`, the router restores the parent’s `req.params`.

## Order decides

```js
app.use((req, res) => res.status(401).send('stop'));
app.get('/x', (req, res) => res.send('ok'));   // never reached on /x
```

- a layer declared before the routes sees every request;
- a layer declared after only sees what no route handled;
- a layer that answers without `next()` masks everything after it;
- the same function mounted twice is crossed twice: `app.use(h)` then
  `app.use('/api', h)` make two layers.

The edge case: answering **and then** calling `next()`.

```js
app.use((req, res, next) => { res.send('m'); next(); });
```

The route below answers in turn, the write throws `ERR_HTTP_HEADERS_SENT`, and
the client keeps `m`: a response that has left is never rewritten.

## Asynchronous

An `async` middleware whose promise rejects needs no `try`: Express 5 routes the
rejection to `next(err)`. But `await next()` does not mean “wait for the
response” — `next()` returns `undefined`, so the `await` resolves almost at once,
before the response is written.
