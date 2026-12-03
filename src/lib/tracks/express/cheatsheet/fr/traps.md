# Pièges

Ce qui reste faux après une relecture attentive : ce que le routeur décide seul,
ce qui a changé depuis Express 4, et ce qu’Express ne voit jamais passer.

## La casse ne compte pas

`app.get('/health', h)` répond aussi à `GET /HEALTH`. La comparaison ignore la
casse par défaut, montages compris : `app.use('/api', h)` couvre `/API/x`.

```js
app.set('case sensitive routing', true); // GET /HEALTH → 404
```

Le réglage appartient à l’app, ou au routeur qui le porte
(`express.Router({ caseSensitive: true })`) : il ne se pose jamais sur une route.

| Réglage | Défaut | Ce qu’il rend significatif |
|---|---|---|
| `case sensitive routing` | désactivé | la casse du chemin |
| `strict routing` | désactivé | la barre finale |

## Ce que le routeur ajoute tout seul

Une app qui déclare `app.get('/p', h)` et `app.post('/p', h2)` répond déjà à
`OPTIONS /p`.

```js
app.get('/p', h);
app.post('/p', h2);
// OPTIONS /p → 200, Allow: GET, HEAD, POST
```

Le routeur liste les méthodes du chemin, triées et sans doublon, et `app.get`
compte `HEAD` avec `GET`. Un chemin qu’aucune route ne couvre reste un 404. Un
`app.use` monté au-dessus reçoit les `OPTIONS` comme le reste : un montage ne
filtre aucune méthode.

`app.param` charge une fois par requête, même quand deux routes déclarent le même
`:id` — la seconde retrouve la valeur déjà lue.

```js
app.param('id', (req, res, next, id) => { /* … */ next(); });
```

Un crochet qui oublie `next()` laisse la requête sans réponse : ni 404, ni 500,
rien ne part.

Un routeur monté garde une référence, pas une copie de ses routes : un
`r.get('/x', h)` écrit après `app.use('/r', r)` répond quand même sur `GET /r/x`.

## Ce qu’Express ne voit pas

Express attrape ce qu’un gestionnaire lève pendant son appel, et le rejet de la
promesse qu’il rend. Le reste s’exécute hors de sa pile.

```js
app.get('/x', (req, res) => {
  setTimeout(() => { throw new Error('late'); }, 10); // process tué, aucune réponse
});

app.use((req, res, next) => {
  try { next(); } catch { res.sendStatus(418); } // jamais atteint
});
```

Le `throw` du minuteur tombe quand la pile d’Express n’existe plus : l’exception
n’est plus une erreur de requête, c’est un `uncaughtException`, et le process
meurt. Le `try` autour de `next()` ne voit rien non plus : le routeur a déjà
transformé l’exception de la route en `next(err)` avant de rendre la main.

## Les signatures qui ont changé

| Express 4 | Express 5 | Ce qui arrive |
|---|---|---|
| `res.json(500, obj)` | `res.status(500).json(obj)` | `200` et le corps `500` |
| `req.param('id')` | `req.params.id`, `req.query.id` | `TypeError` |
| `'/ab?cd'`, `'/ab+cd'` | `'/ab{cd}'`, `'/:id{/:format}'` | `TypeError` à la déclaration |

`json` et `send` ne lisent qu’un argument : dans `res.json(500, { error })`, le
nombre devient le corps et l’objet est ignoré, statut `200`. `req.param` n’existe
plus du tout. Les modificateurs `?` et `+` de path-to-regexp sont partis aussi :
un segment optionnel s’écrit entre accolades, et la forme `?` lève
`TypeError: Unexpected ? at index 3` au moment où la route est déclarée, pas à la
requête. Une expression régulière, elle, passe toujours (`/^\/ab/`).

## La réponse, octet par octet

```js
res.send('ok'); // Content-Type: text/html; charset=utf-8, Content-Length, ETag
res.end('ok');  // le corps seul : ni type, ni charset, ni ETag
```

`send` choisit un type, un charset, calcule un `ETag` et compte les octets avant
d’appeler `end`. `res.end` écrit ce qu’on lui donne et rien d’autre : un client
qui attend du JSON n’a même pas de type à lire.

## Fichiers et cookies

```js
res.sendFile('logo.png');                                  // TypeError
res.sendFile('logo.png', { root: 'public' });               // ok
res.sendFile(path.join(import.meta.dirname, 'logo.png'));   // ok
```

Un chemin relatif est refusé avant toute lecture : il faut un chemin absolu ou
l’option `root`. Un fichier absent sur un chemin absolu, lui, sort en 404 :
`sendFile` passe l’erreur à `next(err)` avec un statut 404, pas un 500.

```js
res.cookie('sid', 'a b');
// Set-Cookie: sid=a%20b; Path=/
res.cookie('sid', 'a b', { httpOnly: true });
// Set-Cookie: sid=a%20b; Path=/; HttpOnly
```

La valeur est encodée par `encodeURIComponent`, `Path=/` est posé sans qu’on le
demande, et `HttpOnly` ne vient que si l’option est écrite : sans elle,
`document.cookie` lit le cookie, et c’est la faille à éviter sur un cookie de
session. Aucun `SameSite` n’est écrit tant qu’on ne le demande pas.
