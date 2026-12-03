# Routeurs

`express.Router()` fabrique une pile autonome qu’on monte dans une autre. Un
routeur ne connaît pas son préfixe : c’est ce qui le rend réutilisable.

## Créer et monter

```js
const api = express.Router();
api.get('/health', (req, res) => res.json({ ok: true }));
app.use('/api', api);
// GET /api/health → {"ok":true}
// GET /health     → 404
```

`app.use('/api', router)` monte la pile sur un préfixe, `app.use(router)` la monte
à la racine. Une route de routeur est **relative** à son montage : y écrire
`/api/x` la placerait à `/api/api/x`, donc en 404.

## Le préfixe est retiré

| Lecture | Dans l’app | Dans le routeur monté sur `/api` |
|---|---|---|
| `req.originalUrl` | `/api/posts/3?x=1` | `/api/posts/3?x=1` |
| `req.baseUrl` | `''` | `/api` |
| `req.url` | `/api/posts/3?x=1` | `/posts/3?x=1` |

`baseUrl` plus `url` redonne l’URL du client, et le préfixe est restauré dès que
le routeur rend la main.

## Ce que le montage couvre

- `/api` couvre `/api`, `/api/` et `/api/users`, jamais `/apix` ;
- `router.get('/')` répond sur `GET /api` comme sur `GET /api/` ;
- le chemin est insensible à la casse par défaut, et une barre finale y est
  ignorée : `app.use('/api/', r)` monte sur `/api`.

## Les paramètres d’un montage

```js
const r = express.Router();
r.get('/posts/:postId', h);
app.use('/users/:userId', r);
// GET /users/7/posts/9 → req.params = { postId: '9' }
```

Sans option, le routeur réécrit `req.params` avec ce que sa propre route a
capturé : `:userId` a disparu. `mergeParams` le lui rend :

```js
const r = express.Router({ mergeParams: true });
// GET /users/7/posts/9 → req.params = { userId: '7', postId: '9' }
```

À nom égal, la fusion écrit les paramètres du routeur par-dessus ceux du parent.
Et un segment consommé par le montage n’est plus là : `app.use('/a/:id', r)` avec
`r.get('/:id')` répond `404` à `GET /a/9`.

## Monter deux fois

```js
const r = express.Router();
r.get('/where', (req, res) => res.json({ base: req.baseUrl }));
app.use('/a', r);
app.use('/b', r);
// GET /b/where → {"base":"/b"}
```

Le même objet routeur répond sous les deux préfixes : il ne stocke rien du
montage, et `req.baseUrl` dit par quelle entrée la requête est passée.

## Ordre et repli

Un routeur est une couche de la pile. Il répond, ou il appelle `next()` : une
requête qu’il ne connaît pas repart dans l’app, **après** le montage, avec le
préfixe restauré dans `req.url`. Une route de l’app déclarée après un montage qui
répond ne sera donc jamais atteinte, et un `app.use` final voit le chemin complet,
même pour une requête passée par un routeur.

## Imbrication

```js
const inner = express.Router({ mergeParams: true });
inner.get('/:postId', h);
const outer = express.Router({ mergeParams: true });
outer.use('/posts', inner);
app.use('/users/:userId', outer);
// GET /users/7/posts/9 → { userId: '7', postId: '9' }
```

Chaque routeur décide pour lui-même : si `outer` est créé sans `mergeParams`,
`:userId` est déjà perdu quand la requête entre dans `inner`.

## Options

| Option | Effet | Défaut |
|---|---|---|
| `mergeParams` | recopie les paramètres du parent dans `req.params` | `false` |
| `caseSensitive` | `/X` et `/x` deviennent deux chemins | `false` |
| `strict` | la barre finale devient significative | `false` |

```js
const api = express.Router({ strict: true });
api.get('/x', h);
app.use('/api', api);   // /api/x → "ok", /api/x/ → 404
```

## Paramètres et erreurs, par routeur

```js
router.param('id', (req, res, next, id) => {
  req.item = items.get(id);
  if (!req.item) return res.sendStatus(404);
  next();
});
router.use((err, req, res, next) => res.status(500).json({ error: err.message }));
```

`router.param` couvre les paramètres des routes de ce routeur ; un paramètre du
chemin de montage appartient à l’app, et c’est `app.param` qui le voit.
