# Routing

An Express app is a stack: every request walks it in declaration order, and the
first handler that answers ends the request. A path does not only say *where*, it
says *when*.

## Route or middleware

| Form | Matches | What the handler does |
|---|---|---|
| `app.get('/x', h)` | `GET /x` and `HEAD /x` | `h` answers or hands over |
| `app.post('/x', h)` | `POST /x` | same, another method |
| `app.all('/x', h)` | every method | same |
| `app.use(h)` | every path, every method | same, mounted on the stack |
| `app.use('/api', h)` | `/api` **and** `/api/…` | prefix stripped from `req.url` |

`app.use` mounts the path as a prefix: `/api` covers `/api`, `/api/` and
`/api/users`, never `/apix`. `req.originalUrl` keeps the whole URL, `req.url`
has lost the prefix — that is what makes a router reusable.

## A parameter never crosses a slash

```js
app.get('/users/:id', h);   // /users/42        → id = '42'
                            // /users/42/x      → 404
app.get('/files/*path', h); // /files/a/b       → path = ['a', 'b']
```

| Form | Captures | Type |
|---|---|---|
| `:id` | one segment | `string` |
| `/*path` | the rest of the path | `string[]`, to join with `join('/')` |
| `/:id?` | one segment, optional | `string \| undefined` |
| `*` | — | `TypeError: Missing parameter name` in Express 5 |

Express 5 adopted path-to-regexp 8: no anonymous wildcard, no regular expression
in a string. `/*path` is the form to write, `/{*path}` to accept the root too.

## Order decides

```js
app.get('/u/:id', (req, res) => res.send('id:' + req.params.id));
app.get('/u/me', (req, res) => res.send('me'));
// GET /u/me → "id:me": the second route is never reached
```

A matching route ends the request; three ways of not ending it:

- `next()` goes to the next handler of the same stack;
- `next('route')` leaves the current route and resumes at the next one;
- `next(err)` jumps to the error handlers.

## Trailing slash and strict mode

Without `strict: true`, `/about/` matches a route declared `/about`. Strict mode
makes the two forms distinct; it is set per router
(`express.Router({ strict: true })`), not per route.

## The query

```js
// GET /q?a=1&a=2
req.query.a;                    // ['1', '2'] — an array of strings
req.query.page ?? 1;            // a missing key is undefined
Number(req.query.page ?? 1);    // 1, and 7 for ?page=7
```

The default parser converts nothing: `?page=7` gives `'7'`, and a repeated key
gives an array. `app.set('query parser', 'extended')` changes the parser, never
the fact that values arrive as text.

## No match

Without a final handler, Express answers with its `finalhandler`: a `404` in
HTML, with `Cannot GET /x` in the body. An `app.use` placed after everything else
replaces it:

```js
app.use((req, res) => res.status(404).json({ error: 'not found' }));
```

That is also why a `app.use` that answers is declared **before** the routes only
when you mean to mask them: the stack runs in order.
