# Corps de requête

Express ne lit aucun corps par lui-même. `req.body` est rempli par un parseur
que tu montes, et ce parseur ne s’exécute que si l’en-tête `Content-Type` lui
convient : le reste du temps, il ne se passe rien et `req.body` reste absent.

## Absent n’est pas vide

| Situation | `req.body` |
|---|---|
| aucun parseur monté | `undefined` |
| `express.json()` monté, requête sans corps | `undefined` |
| `express.json()` monté, corps `{}` | `{}` |
| parseur monté après la route | `undefined` |

```js
app.use(express.json());
app.post('/echo', (req, res) => res.json({ body: req.body }));
// corps {"a":1} → {"body":{"a":1}}
// aucun corps   → {} — la clé disparaît, la valeur est undefined
```

Un corps vide mais envoyé est un objet vide ; une requête sans corps du tout
laisse `req.body` à `undefined`. `req.body?.name` couvre le second cas, une
déstructuration directe le fait planter.

## Un parseur par type de corps

| Parseur | Type lu | `req.body` |
|---|---|---|
| `express.json()` | `application/json` | objet ou tableau |
| `express.urlencoded({ extended: true })` | `application/x-www-form-urlencoded` | objet |
| `express.text()` | `text/plain` | chaîne |
| `express.raw()` | `application/octet-stream` | `Buffer` |

Chaque parseur compare le `Content-Type` à son option `type` et passe la main
sans rien dire quand ça ne correspond pas. `application/vnd.api+json` n’est donc
pas du JSON par défaut : il faut `express.json({ type: 'application/*+json' })`.

L’ordre compte, parce qu’un parseur est un middleware : monté après la route, il
ne s’exécute jamais pour elle. La méthode, elle, ne compte pas : un `DELETE`
avec un corps JSON est parsé comme un `POST`.

## JSON

```js
app.use(express.json({ limit: '1mb' }));
```

| Cas | Réponse |
|---|---|
| corps malformé | `400`, `type` `entity.parse.failed` |
| corps `"str"`, `3` ou `null` | `400`, le mode strict n’accepte qu’un objet ou un tableau |
| corps de plus de 100 Ko | `413`, `type` `entity.too.large` |
| `charset=latin1` | `415`, `type` `charset.unsupported` |

`strict: true` est le défaut : le premier caractère doit ouvrir `{` ou `[`.
`{ strict: false }` accepte n’importe quelle valeur JSON. `limit` vaut `100kb`
par défaut, et un corps plus gros n’est pas lu du tout.

## Formulaire

```js
app.use(express.urlencoded({ extended: true }));
// a[b]=1  → { a: { b: '1' } }
// c=2&c=3 → { c: ['2', '3'] }
```

`extended` vaut `false` par défaut : sans l’option, `a[b]=1` donne la clé
littérale `'a[b]'`, alors qu’une clé répétée, elle, donne toujours un tableau.
Les valeurs sont décodées comme dans une query : `+` devient une espace, `%xx`
un octet.

## Les erreurs du parseur

Le parseur ne répond pas lui-même : il appelle `next(err)` avec un `err.status`
et un `err.type`, et c’est `finalhandler` qui envoie sa page HTML si personne ne
l’intercepte.

```js
app.use(express.json());
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'invalid json' });
  next(err);
});
```

Un gestionnaire d’erreur se reconnaît à ses quatre arguments : placé après les
routes, il reçoit les échecs de lecture, mais jamais une erreur déjà répondue.
Le thème « Erreurs » détaille le reste du mécanisme.

## Ce qu’un parseur ne fait pas

Il ne valide rien, ne convertit aucun type, ne limite pas les champs acceptés.
Un corps `{ "age": "42" }` donne `'42'`, et un parseur absent ne rend pas une
erreur : il rend `undefined`. La garde (`typeof`, champ requis, valeur par
défaut) reste dans le gestionnaire.
