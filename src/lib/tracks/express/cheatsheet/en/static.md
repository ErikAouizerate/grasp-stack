# Static files

`express.static` is a middleware, not a server: it reads the disk for a request,
answers if the requested file exists, and calls `next()` otherwise. Everything
that matters after that — place in the stack, prefix, fallback — follows from it.

## Mounting a folder

```js
app.use(express.static('public'));            // /style.css    → public/style.css
app.use('/assets', express.static('dist'));   // /assets/app.js → dist/app.js
```

`app.use` strips the prefix from `req.url` before handing over: static therefore
always looks for the file at its **own** root, never inside a subfolder named
after the mount.

| Mount | Requested URL | File read |
|---|---|---|
| `express.static(site)` | `/hello.txt` | `site/hello.txt` |
| `app.use('/files', …)` | `/files/hello.txt` | `site/hello.txt` |
| `app.use('/files', …)` | `/hello.txt` | none: `next()`, then 404 |

The path given to `express.static` is resolved to an absolute one **when it is
mounted**, against `process.cwd()`. Started from another folder, a relative path
finds nothing: a 404 that no careful read reveals.

`express.static()` with no argument throws `TypeError: root path required`.

## The file that answers

A served folder answers a directory request with a home file, and that choice is
an option:

```js
app.use(express.static(site));                        // GET / → site/index.html
app.use(express.static(site, { index: 'home.html' })); // GET / → site/home.html
app.use(express.static(site, { index: false }));       // GET / → next()
```

| Request | Answer |
|---|---|
| `GET /` with `index.html` | `200`, `text/html` |
| `GET /` with `{ index: false }` | `next()`, then 404 for want of a route |
| `GET /files` (mounted at `/files`) | `301` to `/files/` |
| `GET /hello` with `{ extensions: ['html'] }` | `hello.html` |

The type leaves with the file: `style.css` goes out as `text/css; charset=utf-8`,
`logo.png` as `image/png`. static also sets an `ETag` and a `Last-Modified`, so a
request sending the same `If-None-Match` back gets a `304` with no body.

## What it does not serve

- **anything but `GET` and `HEAD`**: a `POST /hello.txt` calls `next()` and falls
  to a 404 when nothing else answers;
- **hidden files**: `dotfiles` defaults to `ignore`, so `/.env` is a 404 as if it
  did not exist;
- **anything outside its root**: `/../secret.txt` and its encoded form
  `/%2e%2e%2fsecret.txt` do not leave the served folder, the request ends in a
  404.

A served root exposes everything it holds: a site’s static folder is `public/`,
never the project root.

## Order decides

A missing file hands over: that is what makes a fallback possible, and what makes
the order essential.

```js
app.use(express.static(site));                 // a file, if it exists
app.use((req, res) => res.status(404).json({ error: 'not found' }));
```

Placed **before** static, that `app.use` would answer everything and hide every
file. The SPA fallback pattern is the same, one layer further:

```js
app.use(express.static(site));                     // the files first
app.get('/*splat', (req, res) => res.send('app')); // what is left renders the app
```

## `fallthrough: false`

```js
app.use(express.static(site, { fallthrough: false }));
app.use((err, req, res, next) => res.status(404).json({ error: 'not found' }));
```

Without fallthrough, a missing file becomes an **error**: static calls
`next(err)`, ordinary middleware is skipped, and only a four-argument handler can
answer. An `app.use((req, res) => …)` placed after it never sees the missing file:
`finalhandler` answers its HTML page instead.

The choice costs something: `fallthrough: true` leaves the 404 to the app, `false`
reserves that role for the error handler. Both are defensible, not in the same
app.
