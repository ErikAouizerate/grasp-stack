# Fichiers statiques

`express.static` est un middleware, pas un serveur : il lit le disque pour une
requête, répond si le fichier demandé existe, et appelle `next()` sinon. Tout ce
qui compte ensuite — l’ordre dans la pile, le préfixe, le repli — découle de là.

## Monter un dossier

```js
app.use(express.static('public'));            // /style.css    → public/style.css
app.use('/assets', express.static('dist'));   // /assets/app.js → dist/app.js
```

`app.use` retire le préfixe de `req.url` avant de passer la main : static cherche
donc toujours le fichier à sa **propre** racine, jamais dans un sous-dossier qui
porterait le nom du montage.

| Montage | URL demandée | Fichier lu |
|---|---|---|
| `express.static(site)` | `/hello.txt` | `site/hello.txt` |
| `app.use('/files', …)` | `/files/hello.txt` | `site/hello.txt` |
| `app.use('/files', …)` | `/hello.txt` | aucun : `next()` puis 404 |

Le chemin passé à `express.static` est résolu en absolu **au montage**, contre
`process.cwd()`. Lancé depuis un autre dossier, un chemin relatif ne trouve plus
rien : c’est une source de 404 qui ne se voit pas en relecture.

`express.static()` sans argument lève `TypeError: root path required`.

## Le fichier qui répond

Un dossier servi rend un fichier d’accueil, et ce choix est une option :

```js
app.use(express.static(site));                        // GET / → site/index.html
app.use(express.static(site, { index: 'home.html' })); // GET / → site/home.html
app.use(express.static(site, { index: false }));       // GET / → next()
```

| Demande | Réponse |
|---|---|
| `GET /` avec `index.html` | `200`, `text/html` |
| `GET /` avec `{ index: false }` | `next()`, puis 404 faute de route |
| `GET /files` (montage `/files`) | `301` vers `/files/` |
| `GET /hello` avec `{ extensions: ['html'] }` | `hello.html` |

Le type part avec le fichier : `style.css` sort en `text/css; charset=utf-8`,
`logo.png` en `image/png`. static pose aussi un `ETag` et un `Last-Modified`, donc
une requête qui renvoie le même `If-None-Match` reçoit un `304` sans corps.

## Ce qu’il ne sert pas

- **autre chose que `GET` et `HEAD`** : un `POST /hello.txt` appelle `next()` et
  tombe en 404 si rien d’autre ne répond ;
- **les fichiers cachés** : `dotfiles` vaut `ignore` par défaut, `/.env` est un
  404 comme s’il n’existait pas ;
- **l’extérieur de sa racine** : `/../secret.txt` et sa forme encodée
  `/%2e%2e%2fsecret.txt` ne sortent pas du dossier servi, la requête finit en
  404.

Une racine servie expose tout ce qu’elle contient : le dossier statique d’un site
est `public/`, jamais la racine du projet.

## L’ordre décide

Un fichier absent passe la main : c’est ce qui rend le repli possible, et ce qui
rend l’ordre indispensable.

```js
app.use(express.static(site));                 // un fichier, s’il existe
app.use((req, res) => res.status(404).json({ error: 'not found' }));
```

Placé **avant** static, ce `app.use` répondrait à tout et masquerait chaque
fichier. Le motif du repli SPA est le même, une couche plus loin :

```js
app.use(express.static(site));                     // les fichiers d’abord
app.get('/*splat', (req, res) => res.send('app')); // ce qui reste rend l’app
```

## `fallthrough: false`

```js
app.use(express.static(site, { fallthrough: false }));
app.use((err, req, res, next) => res.status(404).json({ error: 'not found' }));
```

Sans repli, un fichier absent devient une **erreur** : static appelle `next(err)`,
les middleware ordinaires sont sautés, et seul un gestionnaire à quatre arguments
peut répondre. Un `app.use((req, res) => …)` placé après ne verra jamais le
fichier manquant : `finalhandler` répondra sa page HTML à la place.

Le choix se paie : `fallthrough: true` laisse l’app décider du 404, `false` réserve
ce rôle au gestionnaire d’erreur. Les deux se défendent, pas dans la même app.
