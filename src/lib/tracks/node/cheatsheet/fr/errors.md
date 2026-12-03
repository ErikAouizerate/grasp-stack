# Erreurs

`throw` accepte n’importe quelle valeur, `catch` reçoit exactement ce qui a été
jeté. Node y ajoute la forme d’une `Error`, des codes de diagnostic et une règle
de sortie pour les rejets non gérés.

## Ce qu’un `throw` transporte

| Jeté | `instanceof Error` | `String(...)` |
|---|---|---|
| `new Error("boom")` | oui | `Error: boom` |
| `new HttpError("404")` | oui, sous-classe | `Error: 404` |
| `"boom"` | non | `boom` |
| `{ code: "E1" }` | non | `[object Object]` |

`catch` ne filtre rien et ne convertit rien. `thrown.message` sur une chaîne vaut
`undefined` : un service normalise à la frontière, une fois, avec
`thrown instanceof Error ? thrown : new Error("non-error thrown", { cause: thrown })`,
plutôt que dans chaque `catch`.

## La forme d’une `Error`

| Propriété | Statut | Conséquence |
|---|---|---|
| `message` | propre, non énumérable | `Object.keys` l’ignore |
| `stack` | propre, non énumérable | `JSON.stringify` rend `{}` |
| `name` | héritée du prototype | vaut `Error`, même sur une sous-classe |
| `cause` | propre, énumérable | seulement si l’option est passée |

```js
const error = new Error('boom');
Object.keys(error);          // []
JSON.stringify(error);       // {}
error.stack.split('\n')[0];  // 'Error: boom'
error.name = 'BoomError';
error.stack.split('\n')[0];  // 'BoomError: boom'
```

La première ligne de `stack` se formate à la lecture, avec le `name` courant :
poser `this.name` après `super()` suffit à renommer la pile.

## Une sous-classe d’`Error`

```js
class HttpError extends Error {
  constructor(message, options) {
    super(message, options);   // super() d'abord : this n'existe pas avant
    this.name = 'HttpError';
  }
}

new HttpError('404').name;   // 'HttpError' — écrit à la main, sinon 'Error'
```

Écrire `this.message = …` avant `super(message)` lève
`ReferenceError: Must call super constructor … before accessing 'this'`.

## Deux familles de codes

| Famille | Exemples | Origine |
|---|---|---|
| POSIX | `ENOENT`, `EACCES`, `EISDIR`, `ENOTDIR` | `fs`, `net` : l’OS a répondu |
| Node | `ERR_INVALID_ARG_TYPE`, `ERR_ASSERTION`, `ERR_REQUIRE_ASYNC_MODULE` | l’API ou l’argument |

Sur `ENOENT`, l’erreur porte aussi `errno` (`-2`, le nombre du noyau) et
`syscall` (`'open'`). Et `await readFile(1)` rejette une `TypeError` dont `code`
vaut `ERR_INVALID_ARG_TYPE` : le type de l’erreur dit qui l’a levée, le `code`
dit quoi corriger.

## `try`/`catch` autour d’un `await`

Un rejet n’est attrapable qu’une fois attendu dans le `try` :

```js
try {
  save();              // async, non attendu : le catch ne verra jamais le rejet
} catch {
  // jamais exécuté ; le rejet non géré termine Node avec le code 1
}

try {
  return await load(); // le rejet entre dans le catch
} catch (error) {
  // ici
}
```

Un `return promise` sans `await` quitte le `try` avant le rejet : c’est la
différence entre `return` et `return await`, et elle décide qui voit l’erreur.
Deux pièges de plus, tous deux silencieux :

- un `return` dans un `finally` termine la fonction et **abandonne l’exception
  en vol** ; rien ne la signale à l’appelant ;
- un rejet non géré n’est pas ignoré : `--unhandled-rejections=throw` est le
  défaut, le processus s’arrête avec le code 1.

## Envelopper une erreur

```js
try {
  await readFile(path, 'utf8');
} catch (error) {
  throw new Error(`could not load ${path}`, { cause: error });
}
```

Sans `{ cause }`, le `throw` neuf repart d’une pile neuve et l’origine est
perdue. `cause` accepte n’importe quelle valeur : la remontée teste donc
`instanceof Error` à chaque pas (`for (let c = error; c instanceof Error; c = c.cause)`).
`console.log` d’une erreur affiche la cause sous `[cause]` ; la chaîne complète se
remonte à la main.

## Pile d’appels

`error.stack` est capturée à la construction et formatée à la lecture. V8 garde
la pile asynchrone : une erreur levée dans une fonction `async` porte encore la
frame de l’appelant qui l’a attendue (`at inner …` puis `at outer …`).
