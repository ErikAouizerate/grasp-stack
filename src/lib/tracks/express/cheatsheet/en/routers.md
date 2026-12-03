# Routers

`express.Router()` builds a standalone stack that you mount inside another one.
A router does not know its prefix: that is what makes it reusable.

## Create and mount

```js
const api = express.Router();
api.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api', api);
// GET /api/health → {"ok":true}
// GET /health     → 404
```

`app.use('/api', router)` mounts the stack on a prefix, `app.use(router)` mounts
it at the root. A router route is **relative** to its mount: writing `/api/x`
there would place it at `/api/api/x`, hence a 404.

## The prefix is stripped

| Reading | In the app | In the router mounted on `/api` |
|---|---|---|
| `req.originalUrl` | `/api/posts/3?x=1` | `/api/posts/3?x=1` |
| `req.baseUrl` | `''` | `/api` |
| `req.url` | `/api/posts/3?x=1` | `/posts/3?x=1` |

`baseUrl` plus `url` gives the client’s URL back, and the prefix is restored as
soon as the router hands over.

## What the mount covers

- `/api` covers `/api`, `/api/` and `/api/users`, never `/apix`;
- `router.get('/')` answers on `GET /api` as well as on `GET /api/`;
- the path is case-insensitive by default, and a trailing slash on it is ignored:
  `app.use('/api/', r)` mounts on `/api`.

## The parameters of a mount

```js
const r = express.Router();
r.get('/posts/:postId', h);
app.use('/users/:userId', r);
// GET /users/7/posts/9 → req.params = { postId: '9' }
```

With no option, the router rewrites `req.params` with what its own route
captured: `:userId` is gone. `mergeParams` gives it back:

```js
const r = express.Router({ mergeParams: true });
// GET /users/7/posts/9 → req.params = { userId: '7', postId: '9' }
```

On a shared name the merge writes the router’s parameters over the parent’s. And
a segment consumed by the mount is no longer there: `app.use('/a/:id', r)` with
`r.get('/:id')` answers `404` on `GET /a/9`.

## Mounting twice

```js
const r = express.Router();
r.get('/where', (req, res) => res.json({ base: req.baseUrl }));
app.use('/a', r);
app.use('/b', r);
// GET /b/where → {"base":"/b"}
```

The same router object answers under both prefixes: it stores nothing about the
mount, and `req.baseUrl` tells which entry the request came through.

## Order and fallback

A router is a layer of the stack. It answers, or it calls `next()`: a request it
does not know resumes in the app, **after** the mount, with the prefix restored
in `req.url`. An app route declared after a mount that answers is therefore never
reached, and a final `app.use` sees the whole path, even for a request that went
through a router.

## Nesting

```js
const inner = express.Router({ mergeParams: true });
inner.get('/:postId', h);
const outer = express.Router({ mergeParams: true });
outer.use('/posts', inner);
app.use('/users/:userId', outer);
// GET /users/7/posts/9 → { userId: '7', postId: '9' }
```

Every router decides for itself: if `outer` is created without `mergeParams`,
`:userId` is already lost when the request enters `inner`.

## Options

| Option | Effect | Default |
|---|---|---|
| `mergeParams` | copies the parent’s parameters into `req.params` | `false` |
| `caseSensitive` | `/X` and `/x` become two paths | `false` |
| `strict` | a trailing slash becomes significant | `false` |

```js
const api = express.Router({ strict: true });
api.get('/x', h);
app.use('/api', api);   // /api/x → "ok", /api/x/ → 404
```

## Parameters and errors, per router

```js
router.param('id', (req, res, next, id) => {
  req.item = items.get(id);
  if (!req.item) return res.sendStatus(404);
  next();
});
router.use((err, req, res, next) => res.status(500).json({ error: err.message }));
```

`router.param` covers the parameters of this router’s own routes; a parameter
from the mount path belongs to the app, and `app.param` is what sees it.
