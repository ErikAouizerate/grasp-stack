# Traps

What stays wrong after a careful read: what the router decides on its own, what
changed since Express 4, and what Express never sees go past.

## Case does not count

`app.get('/health', h)` also answers `GET /HEALTH`. The comparison ignores case
by default, mounts included: `app.use('/api', h)` covers `/API/x`.

```js
app.set('case sensitive routing', true); // GET /HEALTH → 404
```

The setting belongs to the app, or to the router carrying it
(`express.Router({ caseSensitive: true })`): it is never set on a route.

| Setting | Default | What it makes significant |
|---|---|---|
| `case sensitive routing` | off | the case of the path |
| `strict routing` | off | the trailing slash |

## What the router adds on its own

An app declaring `app.get('/p', h)` and `app.post('/p', h2)` already answers
`OPTIONS /p`.

```js
app.get('/p', h);
app.post('/p', h2);
// OPTIONS /p → 200, Allow: GET, HEAD, POST
```

The router lists the methods of the path, sorted and deduplicated, and `app.get`
counts `HEAD` along with `GET`. A path no route covers stays a 404. An `app.use`
mounted above receives `OPTIONS` like the rest: a mount filters no method.

`app.param` loads once per request, even when two routes declare the same `:id` —
the second finds the value already read.

```js
app.param('id', (req, res, next, id) => { /* … */ next(); });
```

A callback that forgets `next()` leaves the request unanswered: no 404, no 500,
nothing leaves.

A mounted router keeps a reference, not a copy of its routes: an `r.get('/x', h)`
written after `app.use('/r', r)` still answers on `GET /r/x`.

## What Express does not see

Express catches what a handler throws during its call, and the rejection of the
promise it returns. The rest runs outside its stack.

```js
app.get('/x', (req, res) => {
  setTimeout(() => { throw new Error('late'); }, 10); // process killed, no answer
});

app.use((req, res, next) => {
  try { next(); } catch { res.sendStatus(418); } // never reached
});
```

The timer’s `throw` lands when the Express stack no longer exists: the exception
is not a request error any more, it is an `uncaughtException`, and the process
dies. The `try` around `next()` sees nothing either: the router already turned
the route’s exception into `next(err)` before handing back.

## Signatures that changed

| Express 4 | Express 5 | What happens |
|---|---|---|
| `res.json(500, obj)` | `res.status(500).json(obj)` | `200` with the body `500` |
| `req.param('id')` | `req.params.id`, `req.query.id` | `TypeError` |
| `'/ab?cd'`, `'/ab+cd'` | `'/ab{cd}'`, `'/:id{/:format}'` | `TypeError` at declaration |

`json` and `send` read one argument only: in `res.json(500, { error })` the number
becomes the body and the object is ignored, status `200`. `req.param` does not
exist at all any more. The `?` and `+` modifiers of path-to-regexp are gone too:
an optional segment is written between braces, and the `?` form throws
`TypeError: Unexpected ? at index 3` when the route is declared, not when the
request arrives. A regular expression still goes through (`/^\/ab/`).

## The response, byte by byte

```js
res.send('ok'); // Content-Type: text/html; charset=utf-8, Content-Length, ETag
res.end('ok');  // the body alone: no type, no charset, no ETag
```

`send` picks a type, a charset, computes an `ETag` and counts the bytes before
calling `end`. `res.end` writes what it is given and nothing else: a client
expecting JSON has not even a type to read.

## Files and cookies

```js
res.sendFile('logo.png');                                  // TypeError
res.sendFile('logo.png', { root: 'public' });               // ok
res.sendFile(path.join(import.meta.dirname, 'logo.png'));   // ok
```

A relative path is refused before any read: it takes an absolute path or the
`root` option. A file missing on an absolute path, on the other hand, ends in a
404: `sendFile` hands the error to `next(err)` with a 404 status, not a 500.

```js
res.cookie('sid', 'a b');
// Set-Cookie: sid=a%20b; Path=/
res.cookie('sid', 'a b', { httpOnly: true });
// Set-Cookie: sid=a%20b; Path=/; HttpOnly
```

The value is encoded by `encodeURIComponent`, `Path=/` is set without being
asked, and `HttpOnly` only comes when the option is written: without it,
`document.cookie` reads the cookie, which is the hole to avoid on a session
cookie. No `SameSite` is written until it is asked for.
