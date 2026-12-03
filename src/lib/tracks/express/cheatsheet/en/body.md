# Request body

Express reads no body on its own. `req.body` is filled by a parser you mount,
and that parser only runs when the `Content-Type` header suits it: the rest of
the time nothing happens and `req.body` stays absent.

## Absent is not empty

| Situation | `req.body` |
|---|---|
| no parser mounted | `undefined` |
| `express.json()` mounted, request with no body | `undefined` |
| `express.json()` mounted, body `{}` | `{}` |
| parser mounted after the route | `undefined` |

```js
app.use(express.json());
app.post('/echo', (req, res) => res.json({ body: req.body }));
// body {"a":1} → {"body":{"a":1}}
// no body      → {} — the key disappears, the value is undefined
```

A body that is empty but sent is an empty object; a request with no body at all
leaves `req.body` as `undefined`. `req.body?.name` covers the second case, a
plain destructuring throws on it.

## One parser per body type

| Parser | Type read | `req.body` |
|---|---|---|
| `express.json()` | `application/json` | object or array |
| `express.urlencoded({ extended: true })` | `application/x-www-form-urlencoded` | object |
| `express.text()` | `text/plain` | string |
| `express.raw()` | `application/octet-stream` | `Buffer` |

Each parser compares the `Content-Type` with its `type` option and hands over in
silence when it does not match. `application/vnd.api+json` is therefore not JSON
by default: it takes `express.json({ type: 'application/*+json' })`.

Order matters, because a parser is a middleware: mounted after the route, it
never runs for it. The method, however, does not matter: a `DELETE` with a JSON
body is parsed like a `POST`.

## JSON

```js
app.use(express.json({ limit: '1mb' }));
```

| Case | Answer |
|---|---|
| malformed body | `400`, `type` `entity.parse.failed` |
| body `"str"`, `3` or `null` | `400`, strict mode accepts an object or an array only |
| body over 100 KB | `413`, `type` `entity.too.large` |
| `charset=latin1` | `415`, `type` `charset.unsupported` |

`strict: true` is the default: the first character must open `{` or `[`.
`{ strict: false }` accepts any JSON value. `limit` defaults to `100kb`, and a
bigger body is not read at all.

## Form bodies

```js
app.use(express.urlencoded({ extended: true }));
// a[b]=1  → { a: { b: '1' } }
// c=2&c=3 → { c: ['2', '3'] }
```

`extended` defaults to `false`: without the option, `a[b]=1` gives the literal
key `'a[b]'`, while a repeated key still gives an array. Values are decoded as
in a query: `+` becomes a space, `%xx` a byte.

## The parser’s errors

The parser does not answer itself: it calls `next(err)` with an `err.status` and
an `err.type`, and `finalhandler` sends its HTML page when nobody intercepts it.

```js
app.use(express.json());
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid json' });
  next(err);
});
```

An error handler is recognised by its four arguments: placed after the routes,
it receives read failures, and never an error whose response went out already.
The "Errors" theme details the rest of the mechanism.

## What a parser does not do

It validates nothing, converts no type, restricts no accepted field. A body of
`{ "age": "42" }` gives `'42'`, and a missing parser does not raise: it yields
`undefined`. The guard (`typeof`, required field, default value) stays in the
handler.
