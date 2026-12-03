# Réponse

`res` est la moitié qui écrit : un statut, des en-têtes, un corps. Une réponse
part une seule fois, au premier `send`, et ce qui est écrit après ne l’atteint
plus.

## `send` choisit la forme

| Valeur reçue | `Content-Type` | Corps |
|---|---|---|
| une chaîne | `text/html; charset=utf-8` | la chaîne |
| un objet, un tableau, un nombre, un booléen | `application/json; charset=utf-8` | la valeur sérialisée |
| un `Buffer` | `application/octet-stream` | les octets |
| `null` ou rien | aucun | rien |

```js
res.send('ok');                  // text/html; charset=utf-8
res.send(42);                    // 200, corps "42", application/json
res.send({ ok: true });          // 200, corps {"ok":true}
res.type('txt').send('ok');      // text/plain; charset=utf-8
```

Un nombre n’est pas un statut : `res.send(404)` envoie le corps `404` avec un `200`.

## `json` et `send`

```js
res.json({ ok: true });   // {"ok":true}
res.send({ ok: true });   // identique : send confie un objet à json
res.json(null);           // null
res.send(null);           // rien du tout
res.json(undefined);      // rien, mais un Content-Type JSON
```

`send` ne choisit que pour les chaînes et les `Buffer` : tout le reste part par
`json`, mêmes octets et même type. `res.json` sérialise la valeur telle quelle,
`send` traite `null` comme une absence.

## Statut

```js
res.status(201).json({ created: true });
res.status(204).end();          // jamais de corps
res.sendStatus(201);            // 201 et le corps "Created"
```

| Écriture | Statut | Corps |
|---|---|---|
| `res.sendStatus(201)` | 201 | `Created`, en `text/plain` |
| `res.status(201).end()` | 201 | vide |
| `res.status(204).send("x")` | 204 | vide |

`res.status` n’accepte qu’un entier : une chaîne lève une `TypeError`, un code
hors de 100–999 une `RangeError`. `sendStatus` pose le code et envoie son
libellé, ce qui n’est pas la même chose qu’un corps vide.

Sur un `204` comme sur un `304`, `send` retire le corps, le `Content-Type` et le
`Content-Length` : c’est le statut qui décide, pas ce qu’on lui passe.

L’ordre compte. `res.send('ok')` termine la réponse : un `res.status(500)` écrit
après change `res.statusCode` en mémoire, mais la ligne de statut est déjà partie
en `200`.

## En-têtes

```js
res.set('x-rows', '2');                   // la valeur telle quelle
res.set({ 'x-a': '1', 'x-b': '2' });      // plusieurs d’un coup
res.get('x-a');                           // '1', avant l’envoi
res.type('csv');                          // text/csv; charset=utf-8
res.set('Content-Type', 'text/plain');    // text/plain; charset=utf-8
```

`res.set` fait passer un `Content-Type` par `mime.contentType`, qui ajoute le
charset : écrire `text/plain` à la main ne le retire pas. `res.get` lit un
en-tête déjà posé sur `res`, pas celui de la requête (`req.get`).

`x-powered-by: Express` part avec chaque réponse ; `app.disable('x-powered-by')`
le supprime. Un en-tête posé par un middleware avant le routage survit même au
`404` du `finalhandler`.

## Redirection

```js
res.redirect('/login');          // 302, Location: /login
res.redirect(301, '/login');     // permanent
res.location('/login').status(303).end();
```

Le statut par défaut est `302`, et `Location` reçoit l’URL encodée. Le corps
dépend de `Accept` : `text/*` reçoit `Found. Redirecting to /login`, `text/html`
un petit document, et aucun en-tête `Accept` laisse `format` prendre la première
entrée, le texte.

## ETag et `304`

```js
// 1re réponse  : ETag: W/"5-qvTGHdzF6KLavt4PO0gs2a6pQ00"
// 2e requête   : If-None-Match: W/"5-qvTGHdzF6KLavt4PO0gs2a6pQ00"
// réponse      : 304, sans corps ni Content-Type
app.set('etag', false);      // plus aucun ETag
app.set('etag', 'strong');   // ETag fort, sans le préfixe W/
```

`send` pose un `ETag` faible puis teste la fraîcheur avant d’écrire : un client
qui le renvoie obtient `304`, même après un `201` — le `304` écrase le statut.

## Une seule écriture

La deuxième écriture lève `ERR_HTTP_HEADERS_SENT`, qu’Express passe à `next(err)` :
le client garde le corps et le statut déjà partis.

```js
app.get('/x', (req, res) => {
  res.send('a');
  res.send('b');     // ERR_HTTP_HEADERS_SENT, le client a reçu "a"
});
```

Vérifie `res.headersSent` avant d’écrire dans un `catch`.
