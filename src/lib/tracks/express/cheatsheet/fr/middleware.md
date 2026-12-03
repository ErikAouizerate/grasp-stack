# Middleware

Une app Express est une pile de couches. Un middleware est une couche qui reçoit
la requête, la réponse et une fonction pour passer à la suite : il peut lire,
écrire, répondre, ou rendre la main.

## La signature

```js
app.use((req, res, next) => { /* … */ });        // couche ordinaire
app.use((err, req, res, next) => { /* … */ });   // gestionnaire d’erreur
app.get('/x', (req, res, next) => { /* … */ });  // couche d’une route
```

| Écriture | Atteinte | Rôle |
|---|---|---|
| `app.use(h)` | toutes méthodes, tous chemins | chaque requête |
| `app.use('/api', h)` | `/api`, `/api/…` | préfixe retiré de `req.url` |
| `app.get('/x', h)` | `GET /x` et `HEAD /x` | répond ou rend la main |
| `app.get('/x', a, b)` | `GET /x` | `a` puis `b` dans la même route |

Un `app.use` monté sur un chemin ne filtre pas : il retire le préfixe, laisse la
couche travailler, et le routeur le restitue après `next()`.

## `next()` rend la main

| Appel | Effet |
|---|---|
| `next()` | couche suivante de la pile |
| `next('route')` | route suivante, gestionnaires restants de la route sautés |
| `next('router')` | sortie du routeur courant |
| `next(err)` | chemin d’erreur, gestionnaires à quatre paramètres seulement |
| répondre sans `next()` | la pile s’arrête là |

`next()` est synchrone : ce qui est écrit après s’exécute après le passage à la
couche suivante, pas après la réponse.

```js
app.use((req, res, next) => {
  next();
  res.locals.tag = 'late';   // la route a déjà répondu : trop tard
});
```

Dans un `app.use`, `next('route')` ne saute rien : `'route'` est un signal que
seule une route interprète, le routeur l’efface et reprend la pile.

## Ce qu’une couche lit

```js
app.use('/search', (req, res, next) => {
  req.url;         // '/?q=express'  — préfixe retiré
  req.baseUrl;     // '/search'
  req.originalUrl; // '/search?q=express'
  req.params;      // {} — ou les paramètres du chemin de montage
  next();          // le routeur rend l’URL entière à la couche suivante
});
```

`res.locals` est créé pour la réponse : la couche suivante le relit, et il suit
`res` jusqu’au gestionnaire d’erreur. `app.locals` vit avec l’app et fuit d’une
requête à l’autre.

Un `app.use('/u/:id', h)` capture `req.params.id` pour la durée de sa couche ;
après `next()`, le routeur restaure le `req.params` du parent.

## L’ordre décide

```js
app.use((req, res) => res.status(401).send('stop'));
app.get('/x', (req, res) => res.send('ok'));   // jamais atteint sur /x
```

- une couche déclarée avant les routes voit toutes les requêtes ;
- une couche déclarée après ne voit que ce qu’aucune route n’a traité ;
- une couche qui répond sans `next()` masque tout ce qui suit ;
- la même fonction montée deux fois est traversée deux fois : `app.use(h)` puis
  `app.use('/api', h)` font deux couches.

Le cas limite : répondre **puis** appeler `next()`.

```js
app.use((req, res, next) => { res.send('m'); next(); });
```

La route en dessous répond à son tour, l’écriture lève `ERR_HTTP_HEADERS_SENT`,
et le client garde `m` : une réponse partie ne se réécrit pas.

## Asynchrone

Un middleware `async` dont la promesse rejette n’a pas besoin d’un `try` :
Express 5 route le rejet vers `next(err)`. En revanche `await next()` ne veut pas
dire « attends la réponse » — `next()` rend `undefined`, donc l’`await` rend la
main presque tout de suite, avant que la réponse soit écrite.
