# Testing an app

An Express app is a function that takes a request and a response: a test needs no
port, no socket, no network. You build the app, send it one in-memory request,
and read the answer it produced.

## No port

`app.listen` reserves a port you have to release, and leaves the test waiting on a
network round trip. The app itself does not need one: its `handle` method takes
the two protocol objects and walks them through the stack.

The drills’ helper does exactly that:

```js
// request(routes, { method, url, headers, body })
const res = await request(register, {
  method: 'POST',
  url: '/items',
  headers: { 'content-type': 'application/json' },
  body: { name: 'ada' }
});
```

It builds a new app, waits for `register(app)` to declare its routes, sends **one**
request over an in-memory stream and returns the finished response. Nothing to
close: the promise resolves when the answer is complete, and two examples share no
port at all.

A request nobody handles is Express’ own 404; an error nobody handles is a 500.
Both read as a response, not as a rejection.

## What a test reads

| Field | Content | The trap |
|---|---|---|
| `status` | response code | `200` by default, even with no `res.status` |
| `headers` | response headers | names lowercased, values as strings |
| `text` | raw body | always a string, even empty |
| `json` | parsed body | `null` when the type does not say JSON |

`headers` keeps no case: `res.set('X-Total', '2')` reads as `headers['x-total']`,
with the string `'2'` as value. A header set by a middleware leaves with the
`finalhandler`’s 404: it is there even on a response the app did not write.

`json` does not guess: it parses what `Content-Type` announces as JSON. A
`res.type('text/csv').send('a,b')` gives `json === null` and `text === 'a,b'`.

## Assertions that lie

- **exact `content-type`**: `res.json` sends `application/json; charset=utf-8`. A
  strict equality against `application/json` fails; compare the prefix.
- **`x-powered-by`**: Express adds it to every response. A test checking its
  absence fails until the app runs `app.disable('x-powered-by')`, and setting it
  to an empty value keeps the header in place.
- **redirect**: `res.redirect('/login')` answers `302` and puts `/login` in
  `Location`. The test reads that response; it does not follow the target.
- **`204`**: no body, so `text === ''` and `json === null`. A `res.json` on a
  `204` sends nothing.
- **double send**: `res.send('a'); res.send('b')` leaves `200` and `a`. The second
  call raises `ERR_HTTP_HEADERS_SENT` after the headers left, and the test only
  sees the first response.

## A request body

A body only arrives readable when the type announces it and the parser is mounted
above the route:

```js
const res = await request(items, {
  method: 'POST',
  url: '/items',
  headers: { 'content-type': 'application/json' }, // without this header, req.body stays undefined
  body: { name: 'ada' }
});
```

The helper serialises an object and sets its length; it does not guess the type. A
test that forgets the header does not send JSON, it sends text `express.json()`
ignores.

## What the test shares

`request` rebuilds the app on every call, not the module that describes it:

- a variable declared at module level survives from one example to the next, and a
  counter keeps climbing;
- `app.locals` starts fresh, because the app is new.

That is what makes test state dangerous: what lives outside the app does not reset
by itself.

## What this sheet does not cover

No test runner, no port, no network, no followed redirect, no binary body and no
compression, no cookie jar. The helper described here covers one request, one
response, and what a test reads inside them — the rest belongs to a real HTTP
client.
