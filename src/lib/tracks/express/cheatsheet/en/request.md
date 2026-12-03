# Request

`req` is not the raw message: it is what Express kept of it. Part is read from
the request, part is computed from the app’s settings, and nothing is converted
for you.

## Four ways of naming the same URL

```js
// GET /api/users/42?fields=name, mounted inside app.use('/api', h)
req.originalUrl; // '/api/users/42?fields=name'
req.baseUrl;     // '/api'
req.path;        // '/users/42'
req.url;         // '/users/42?fields=name'
```

| Form | Content | Effect of mounting |
|---|---|---|
| `req.originalUrl` | the received URL, whole | never changed |
| `req.baseUrl` | the mounted prefix | grows with every mount |
| `req.path` | the path alone | prefix stripped, query cut |
| `req.url` | path + query | prefix stripped |

## Path parameters

```js
app.get('/users/:id', (req, res) => {
  req.params.id;         // '42' — always a string
  Number(req.params.id); // 42, the conversion is yours
});

// GET /users/a%2Fb
req.params.id;           // 'a/b' — decoded after matching
```

`req.params` is rebuilt per layer: an `app.use` with no path gets `{}`, an
`app.use('/u/:id', h)` gets `{ id }`. A parameter may therefore hold a `/` once
decoded: refusing that case is the code’s job.

## The query

```js
// GET /search?q=node&tag=a&tag=b&flag
req.query.q;    // 'node'
req.query.tag;  // ['a', 'b']
req.query.flag; // ''
req.query.none; // undefined
```

| Case | Value |
|---|---|
| `?page=2` | `'2'`, a string |
| `?tag=a&tag=b` | `['a', 'b']` |
| `?flag` | `''`, present and empty |
| `?q[a]=1` | key `'q[a]'`, no nesting |

The default parser is the simple one: no nested object, no array built for you.
`app.set('query parser', 'extended')` switches to `qs` and interprets brackets.
Values are decoded as in a form: `+` becomes a space, `%xx` a byte.

`req.query` is a getter: it runs the parser again on every read.

```js
req.query.n = 5;
req.query.n; // undefined — the object you write is never the one you read
const { n } = req.query; // read first, work afterwards
```

## Headers

```js
req.get('user-agent');     // case-insensitive
req.get('x-trace');        // undefined when the header is missing
req.headers['user-agent']; // the value
req.headers['User-Agent']; // undefined: Node lowercases header names
```

`req.get()` returns `undefined` for a missing header and `''` for a header that
is present but empty: two different cases, and only one is covered by `??`.

| Read | Returns |
|---|---|
| `req.host` | the `Host` header as sent, port included |
| `req.hostname` | the same without the port |
| `req.is('json')` | `'json'`, `false`, or `null` without a body |
| `req.method` | the method, uppercased |

## Body and address

`req.body` only exists after a parser mounted above the route: without
`express.json()` it is `undefined`, body or not. The details live in the
"Request body" cheatsheet.

`req.ip` and `req.ips` read the socket address. An `X-Forwarded-For` header
enters neither list until `app.set('trust proxy', …)` says which proxy to
believe; `req.protocol` and `req.secure` follow the same rule.

```js
app.set('trust proxy', 'loopback');
req.ips; // ['1.2.3.4'] — the header is finally read
```

## What `req` does not do

Nothing is converted, validated or filtered: `params` and `query` are text, the
shape of a `query` value depends on what the client sent, and a missing field is
not an empty field. A handler that reads `req.query.page` without `Number()` or
a type test works on whatever the client decided to send.
