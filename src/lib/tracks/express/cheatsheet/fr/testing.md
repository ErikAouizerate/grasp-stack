# Tester une app

Une app Express est une fonction qui prend une requête et une réponse : un test
n’a besoin ni de port, ni de socket, ni de réseau. On construit l’app, on lui
envoie une requête en mémoire, et on lit la réponse qu’elle a produite.

## Sans port

`app.listen` réserve un port, qu’il faut libérer, et fait attendre le test sur un
aller-retour réseau. L’app elle-même n’en a pas besoin : sa méthode `handle`
prend les deux objets du protocole et les traverse.

Le helper des exercices fait exactement ça :

```js
// request(routes, { method, url, headers, body })
const res = await request(register, {
  method: 'POST',
  url: '/items',
  headers: { 'content-type': 'application/json' },
  body: { name: 'ada' }
});
```

Il construit une app neuve, attend que `register(app)` ait déclaré ses routes,
envoie **une** requête sur un flux en mémoire et rend la réponse finie. Rien à
fermer : la promesse résout quand la réponse est complète, et deux exemples ne
partagent aucun port.

Une requête que personne ne traite est le 404 d’Express ; une erreur que personne
ne traite est un 500. Les deux se lisent comme une réponse, pas comme un rejet.

## Ce qu’un test lit

| Champ | Contenu | Le piège |
|---|---|---|
| `status` | code de la réponse | `200` par défaut, même sans `res.status` |
| `headers` | en-têtes de réponse | noms en minuscules, valeurs en chaîne |
| `text` | corps brut | toujours une chaîne, même vide |
| `json` | corps parsé | `null` si le type ne dit pas JSON |

`headers` ne garde pas la casse : un `res.set('X-Total', '2')` se lit
`headers['x-total']`, et la valeur est la chaîne `'2'`. Un en-tête posé par un
middleware part avec le 404 du `finalhandler` : il est là même sur une réponse
que l’app n’a pas écrite.

`json` ne devine pas : il parse ce que le `Content-Type` annonce comme JSON. Un
`res.type('text/csv').send('a,b')` donne `json === null` et `text === 'a,b'`.

## Les assertions qui trompent

- **`content-type` exact** : `res.json` envoie `application/json; charset=utf-8`.
  Une égalité stricte sur `application/json` échoue ; compare le préfixe.
- **`x-powered-by`** : Express l’ajoute à toute réponse. Un test qui vérifie son
  absence échoue tant que l’app n’a pas fait `app.disable('x-powered-by')`, et le
  poser à vide laisse l’en-tête en place.
- **redirection** : `res.redirect('/login')` répond `302` et met `/login` dans
  `Location`. Le test lit cette réponse ; il ne suit pas la cible.
- **`204`** : pas de corps, donc `text === ''` et `json === null`. Un `res.json`
  sur un `204` n’envoie rien.
- **envoi double** : `res.send('a'); res.send('b')` laisse `200` et `a`. Le second
  appel lève `ERR_HTTP_HEADERS_SENT` après le départ des en-têtes, et le test ne
  voit que la première réponse.

## Un corps de requête

Un corps n’arrive lisible que si le type l’annonce et si le parseur est monté
au-dessus de la route :

```js
const res = await request(items, {
  method: 'POST',
  url: '/items',
  headers: { 'content-type': 'application/json' }, // sans cet en-tête, req.body reste undefined
  body: { name: 'ada' }
});
```

Le helper sérialise un objet et pose la longueur ; il ne devine pas le type. Un
test qui oublie l’en-tête n’envoie pas du JSON, il envoie du texte que
`express.json()` ignore.

## Ce que le test partage

`request` refait l’app à chaque appel, pas le module qui la décrit :

- une variable déclarée au niveau du module survit d’un exemple à l’autre, et un
  compteur continue de monter ;
- `app.locals`, lui, repart à neuf, puisque l’app est neuve.

C’est ce qui rend un état de test dangereux : ce qui vit hors de l’app ne se
remet pas à zéro tout seul.

## Ce que cette fiche ne couvre pas

Pas de coureur de tests, pas de port, pas de réseau, pas de redirection suivie,
pas de binaire ni de compression, pas de pot à cookies. Le helper décrit ici
couvre une requête, une réponse, et ce qu’un test lit dedans — le reste appartient
à un vrai client HTTP.
