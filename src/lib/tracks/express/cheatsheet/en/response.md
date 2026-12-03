# Response

`res` is the half that writes: a status, headers, a body. A response leaves once,
at the first `send`, and whatever is written afterwards never reaches it.

## `send` picks the shape

| Value received | `Content-Type` | Body |
|---|---|---|
| a string | `text/html; charset=utf-8` | the string |
| an object, an array, a number, a boolean | `application/json; charset=utf-8` | the serialised value |
| a `Buffer` | `application/octet-stream` | the bytes |
| `null`, or nothing | none | nothing |

```js
res.send('ok');                  // text/html; charset=utf-8
res.send(42);                    // 200, body "42", application/json
res.send({ ok: true });          // 200, body {"ok":true}
res.type('txt').send('ok');      // text/plain; charset=utf-8
```

A number is not a status: `res.send(404)` sends the body `404` with a `200`. The
status is set by `res.status`.

## `json` and `send`

```js
res.json({ ok: true });   // {"ok":true}
res.send({ ok: true });   // the same: send hands an object to json
res.json(null);           // null
res.send(null);           // nothing at all
res.json(undefined);      // nothing, but a JSON Content-Type
```

`send` only picks for strings and `Buffer`s: everything else goes through `json`,
same bytes and same type. `res.json` serialises the value as it stands, `send`
treats `null` as an absence.

## Status

```js
res.status(201).json({ created: true });
res.status(204).end();          // never a body
res.sendStatus(201);            // 201 and the body "Created"
```

| Form | Status | Body |
|---|---|---|
| `res.sendStatus(201)` | 201 | `Created`, as `text/plain` |
| `res.status(201).end()` | 201 | empty |
| `res.status(204).send("x")` | 204 | empty |

`res.status` only accepts an integer: a string raises a `TypeError`, a code
outside 100–999 a `RangeError`. `sendStatus` sets the code and sends its label,
which is not the same thing as an empty body.

On a `204` as on a `304`, `send` strips the body, the `Content-Type` and the
`Content-Length`: the status decides, not what it is handed.

Order matters. `res.send('ok')` ends the response: a `res.status(500)` written
afterwards changes `res.statusCode` in memory, but the status line has already
left as `200`.

## Headers

```js
res.set('x-rows', '2');                   // the value as it stands
res.set({ 'x-a': '1', 'x-b': '2' });      // several at once
res.get('x-a');                           // '1', before sending
res.type('csv');                          // text/csv; charset=utf-8
res.set('Content-Type', 'text/plain');    // text/plain; charset=utf-8
```

`res.set` runs a `Content-Type` through `mime.contentType`, which appends the
charset: writing `text/plain` by hand does not remove it. `res.get` reads a
header already set on `res`, not the request’s one (`req.get`).

`x-powered-by: Express` leaves with every response; `app.disable('x-powered-by')`
removes it. A header set by a middleware before routing survives even the
`finalhandler`’s `404`.

## Redirect

```js
res.redirect('/login');          // 302, Location: /login
res.redirect(301, '/login');     // permanent
res.location('/login').status(303).end();
```

The default status is `302`, and `Location` receives the encoded URL. The body
depends on `Accept`: `text/*` gets `Found. Redirecting to /login`, `text/html` a
small document, and a missing `Accept` lets `format` take the first entry, the
text.

## ETag and `304`

```js
// first response : ETag: W/"5-qvTGHdzF6KLavt4PO0gs2a6pQ00"
// second request : If-None-Match: W/"5-qvTGHdzF6KLavt4PO0gs2a6pQ00"
// answer         : 304, no body and no Content-Type
app.set('etag', false);      // no ETag at all
app.set('etag', 'strong');   // strong ETag, without the W/ prefix
```

`send` sets a weak `ETag` then checks freshness before writing: a client sending
it back gets `304`, even after a `201` — the `304` overwrites the status.

## A single write

The second write raises `ERR_HTTP_HEADERS_SENT`, which Express passes to
`next(err)`: the client keeps the body and the status already on their way.

```js
app.get('/x', (req, res) => {
  res.send('a');
  res.send('b');     // ERR_HTTP_HEADERS_SENT, the client received "a"
});
```

Check `res.headersSent` before writing from a `catch`.
