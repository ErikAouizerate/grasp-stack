# Erreurs

Express a un second chemin dans la pile : celui des erreurs. Il ne traverse que
les gestionnaires à quatre paramètres, dans l’ordre de déclaration, et il finit
sur le gestionnaire par défaut si personne ne répond.

## La signature fait le métier

```js
app.get('/x', (req, res) => { /* … */ });                          // middleware
app.use((err, req, res, next) => res.status(500).json({ … }));    // erreur
```

| Écriture | Arité | Express l’appelle |
|---|---|---|
| `(req, res, next)` | 3 | middleware ordinaire |
| `(err, req, res, next)` | 4 | gestionnaire d’erreur |
| `(err, req, res)` | 3 | `(req, res, next)` : `err` reçoit `req` |
| `(err, req, res, next = () => {})` | 3 | middleware ordinaire |

Express lit `fn.length` : une valeur par défaut ne compte pas, donc un `next`
avec défaut transforme le gestionnaire d’erreur en middleware et l’erreur part au
gestionnaire par défaut.

## Ce qui devient une erreur

- `next(valeur)`, sauf `'route'` et `'router'` — une chaîne marche aussi comme
  erreur ;
- une exception levée dans un gestionnaire : Express appelle chaque gestionnaire dans un `try` ;
- une promesse rejetée par un gestionnaire `async` (Express 5 ; Express 4
  laissait la requête pendre) ;
- un corps JSON invalide vu par `express.json()` : `400`, `err.status` vaut 400,
  `err.type` vaut `entity.parse.failed`.

```js
app.get('/fail', async () => {
  throw new Error('boom');   // devient next(err) tout seul
});
```

## L’ordre décide

Un gestionnaire d’erreur ne voit que les erreurs des couches déclarées **après**
lui : déclaré avant la route qui lève, il n’est jamais atteint et le client reçoit
500.

```js
app.get('/x', h);
app.use((err, req, res, next) => res.status(400).json({ error: err.message }));
```

Sur le chemin d’erreur, tout ce qui n’a pas quatre paramètres est sauté : la
route en cours, ses gestionnaires restants, les middlewares suivants.

## Déléguer

| Geste | Où va l’erreur |
|---|---|
| `next(err)` | au gestionnaire d’erreur suivant |
| `throw` dans un gestionnaire d’erreur | au gestionnaire d’erreur suivant |
| `next(err)` sans autre gestionnaire | au gestionnaire par défaut |
| `next('router')` | sortie du routeur, erreur effacée |

Un gestionnaire d’erreur qui ne répond pas et n’appelle pas `next()` laisse la
requête ouverte : c’est le seul cas où le client n’a rien.

## Le gestionnaire par défaut

Sans gestionnaire d’erreur, Express termine lui-même :

- statut 500, ou `err.status` / `err.statusCode` s’il est entre 400 et 599 ;
- la pile dans le corps du HTML, hors production ;
- si les en-têtes sont déjà partis, la connexion est coupée au lieu d’une
  seconde réponse.

## Réponse déjà partie

```js
app.get('/x', (req, res, next) => {
  res.status(202).send('queued');
  next(new Error('late'));        // trop tard pour écrire
});
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  res.status(500).json({ error: err.message });
});
```

Le client garde le `202` et `queued`. `res.headersSent` est le seul juge : une
seconde écriture lève `ERR_HTTP_HEADERS_SENT`, et cette erreur remplace la
première. La même `res` traverse les deux chemins, donc `res.locals` écrit avant
l’échec est toujours lisible dans le gestionnaire d’erreur.
