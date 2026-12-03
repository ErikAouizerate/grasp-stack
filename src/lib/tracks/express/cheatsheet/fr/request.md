# Requête

`req` n’est pas le message brut : c’est ce qu’Express en a retenu. Une partie est
lue dans la requête, une autre est calculée d’après les réglages de l’app, et
rien n’est converti pour toi.

## Quatre façons de nommer la même URL

```js
// GET /api/users/42?fields=name, monté dans app.use('/api', h)
req.originalUrl; // '/api/users/42?fields=name'
req.baseUrl;     // '/api'
req.path;        // '/users/42'
req.url;         // '/users/42?fields=name'
```

| Écriture | Contenu | Effet du montage |
|---|---|---|
| `req.originalUrl` | l’URL reçue, entière | inchangée |
| `req.baseUrl` | le préfixe monté | s’allonge à chaque montage |
| `req.path` | le chemin seul | préfixe retiré, query coupée |
| `req.url` | chemin + query | préfixe retiré |

## Les paramètres de chemin

```js
app.get('/users/:id', (req, res) => {
  req.params.id;         // '42' — toujours une chaîne
  Number(req.params.id); // 42, la conversion est à ta charge
});

// GET /users/a%2Fb
req.params.id;           // 'a/b' — décodé après la correspondance
```

`req.params` est reconstruit à chaque couche : un `app.use` sans chemin reçoit
`{}`, un `app.use('/u/:id', h)` reçoit `{ id }`. Un paramètre peut donc contenir
un `/` une fois décodé : c’est au code de refuser ce cas.

## La query

```js
// GET /search?q=node&tag=a&tag=b&flag
req.query.q;    // 'node'
req.query.tag;  // ['a', 'b']
req.query.flag; // ''
req.query.none; // undefined
```

| Cas | Valeur |
|---|---|
| `?page=2` | `'2'`, une chaîne |
| `?tag=a&tag=b` | `['a', 'b']` |
| `?flag` | `''`, présente et vide |
| `?q[a]=1` | clé `'q[a]'`, sans imbrication |

Le parseur par défaut est le simple : pas d’objet imbriqué, pas de tableau
fabriqué. `app.set('query parser', 'extended')` passe à `qs` et interprète les
crochets. Les valeurs sont décodées comme dans un formulaire : `+` devient une
espace, `%xx` un octet.

`req.query` est un accesseur : il relance le parseur à chaque lecture.

```js
req.query.n = 5;
req.query.n; // undefined — l'objet écrit n'est jamais celui qu'on relit
const { n } = req.query; // lis d'abord, travaille ensuite
```

## Les en-têtes

```js
req.get('user-agent');     // insensible à la casse
req.get('x-trace');        // undefined si l'en-tête manque
req.headers['user-agent']; // la valeur
req.headers['User-Agent']; // undefined : Node met les noms en minuscules
```

`req.get()` rend `undefined` pour un en-tête absent et `''` pour un en-tête
présent mais vide : deux cas différents, un seul se teste avec `??`.

| Lecture | Rend |
|---|---|
| `req.host` | l’en-tête `Host` tel quel, port compris |
| `req.hostname` | le même sans le port |
| `req.is('json')` | `'json'`, `false`, ou `null` sans corps |
| `req.method` | la méthode, en majuscules |

## Corps et adresse

`req.body` n’existe qu’après un parseur monté au-dessus de la route : sans
`express.json()`, il vaut `undefined`, corps ou non. Le détail est dans la fiche
« Corps de requête ».

`req.ip` et `req.ips` lisent l’adresse du socket. Un en-tête `X-Forwarded-For`
n’entre dans aucune des deux tant que `app.set('trust proxy', …)` n’a pas dit
quel proxy croire ; `req.protocol` et `req.secure` suivent la même règle.

```js
app.set('trust proxy', 'loopback');
req.ips; // ['1.2.3.4'] — l'en-tête est enfin lu
```

## Ce que `req` ne fait pas

Rien n’est converti, validé ni filtré : `params` et `query` sont du texte, les
valeurs de `query` changent de forme selon ce que le client envoie, et un champ
absent n’est pas un champ vide. Un gestionnaire qui lit `req.query.page` sans
`Number()` ni test de type travaille sur ce que le client a décidé d’envoyer.
