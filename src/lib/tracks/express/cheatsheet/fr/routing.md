# Routage

Une app Express est une pile : chaque requête la traverse dans l’ordre de
déclaration, et le premier gestionnaire qui répond termine la requête. Un chemin
ne dit pas seulement *où*, il dit *quand*.

## Route ou middleware

| Écriture | Correspond à | Ce que fait le gestionnaire |
|---|---|---|
| `app.get('/x', h)` | `GET /x` et `HEAD /x` | `h` répond ou passe la main |
| `app.post('/x', h)` | `POST /x` | idem, pour une autre méthode |
| `app.all('/x', h)` | toutes les méthodes | idem |
| `app.use(h)` | tout chemin, toute méthode | idem, monté sur la pile |
| `app.use('/api', h)` | `/api` **et** `/api/…` | préfixe retiré de `req.url` |

`app.use` monte le chemin comme un préfixe : `/api` couvre `/api`, `/api/` et
`/api/users`, jamais `/apix`. `req.originalUrl` garde l’URL complète, `req.url`
n’a plus le préfixe — c’est ce qui rend un routeur réutilisable.

## Un paramètre ne franchit pas la barre oblique

```js
app.get('/users/:id', h);   // /users/42        → id = '42'
                            // /users/42/x      → 404
app.get('/files/*path', h); // /files/a/b       → path = ['a', 'b']
```

| Écriture | Capture | Type |
|---|---|---|
| `:id` | un segment | `string` |
| `/*path` | le reste du chemin | `string[]`, à rejoindre avec `join('/')` |
| `/:id?` | un segment, optionnel | `string \| undefined` |
| `*` | — | `TypeError: Missing parameter name` en Express 5 |

Express 5 a adopté path-to-regexp 8 : plus de joker anonyme, plus d’expression
régulière en chaîne. `/*path` est la forme à écrire, `/{*path}` pour accepter
aussi la racine.

## L’ordre décide

```js
app.get('/u/:id', (req, res) => res.send('id:' + req.params.id));
app.get('/u/me', (req, res) => res.send('me'));
// GET /u/me → "id:me" : la seconde route n'est jamais atteinte
```

Une route qui correspond arrête la requête ; trois façons de ne pas la terminer :

- `next()` passe au gestionnaire suivant de la même pile ;
- `next('route')` quitte la route courante et reprend à la suivante ;
- `next(err)` saute aux gestionnaires d’erreur.

## Barre finale et mode strict

Sans `strict: true`, `/about/` correspond à une route déclarée `/about`. Le mode
strict rend les deux formes distinctes ; il se règle par routeur
(`express.Router({ strict: true })`), pas par route.

## La query

```js
// GET /q?a=1&a=2
req.query.a;                    // ['1', '2'] — un tableau de chaînes
req.query.page ?? 1;            // la clé absente vaut undefined
Number(req.query.page ?? 1);    // 1, et 7 pour ?page=7
```

Le parseur par défaut ne convertit rien : `?page=7` donne `'7'`, et une clé
répétée donne un tableau. `app.set('query parser', 'extended')` change de
parseur, jamais le fait que les valeurs arrivent en texte.

## Pas de correspondance

Sans gestionnaire final, Express répond par son `finalhandler` : un `404` en
HTML, avec `Cannot GET /x` dans le corps. Un `app.use` placé après tout le reste
le remplace :

```js
app.use((req, res) => res.status(404).json({ error: 'not found' }));
```

C’est aussi ce qui explique qu’un `app.use` répondant soit déclaré **avant** les
routes seulement si l’on veut les masquer : la pile va dans l’ordre.
