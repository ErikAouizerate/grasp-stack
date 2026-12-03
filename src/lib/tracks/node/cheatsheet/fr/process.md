# Processus

Une invocation de `node` est un processus, et `process` est l’objet global qui le
décrit : arguments, environnement, dossier, code de sortie. Rien ne survit à sa
mort.

## `argv`

```js
// node app.js --port 3000
process.argv;                         // [ '/usr/bin/node', '/srv/app.js', '--port', '3000' ]
process.argv[0] === process.execPath; // true
process.argv[1];                      // '/srv/app.js', résolu en absolu
process.argv.slice(2);                // [ '--port', '3000' ]
```

| Tableau | Contient |
|---|---|
| `process.argv` | l’exécutable, le script résolu, puis les arguments du programme |
| `process.execArgv` | les drapeaux passés à `node` lui-même |

`node --max-old-space-size=100 app.js --port 3000` laisse le drapeau de Node dans
`execArgv` : `argv` ne garde que l’exécutable, le script et `--port 3000`.
`argv[1]` est le chemin absolu, jamais la chaîne tapée.

## `env`

Un environnement ne transporte que du texte.

```js
process.env.PORT = 3000;
typeof process.env.PORT;       // 'string'
process.env.MODE = undefined;
process.env.MODE;              // 'undefined', le texte
delete process.env.MODE;       // la seule façon de retirer
Number(process.env.PORT ?? 0); // la conversion est à ta charge
```

Affecter `undefined` n’efface rien : la valeur est convertie en chaîne avant
l’écriture. Une variable absente vaut `undefined` et `Number(undefined)` donne
`NaN`, pas `0` : un défaut se pose explicitement.

## `exitCode` contre `exit`

| Appel | Effet |
|---|---|
| `process.exitCode = 1` | le code sera 1, la boucle va au bout |
| `process.exit(1)` | sortie immédiate, code 1 |
| `process.exit()` | sortie immédiate, `exitCode` s’il a été posé, sinon 0 |

```js
process.exitCode = 1;
setTimeout(() => console.log('encore'), 50);                // passe, puis sortie 1
try { process.exit(0); } finally { console.log('jamais'); } // rien
```

`exit` quitte sur place, sans dérouler la pile : ni `finally`, ni code après
l’appel. Il ne vide pas non plus un `stdout` en pipe, d’où la sortie tronquée
derrière `| tee`. `exitCode` laisse finir le travail en attente et sert à marquer
un échec ; `exit` ne sert qu’à l’arrêt volontaire. `process.exitCode = 'boom'`
lève `ERR_INVALID_ARG_TYPE` : un code est un entier.

## `cwd`

```js
process.cwd();         // le dossier de lancement
import.meta.dirname;   // le dossier du fichier
process.chdir('/tmp'); // déplace le processus entier
```

`node src/build.js` lancé depuis `/srv` donne `cwd` à `/srv` et `dirname` à
`/srv/src`. Un chemin relatif passé à `fs` se résout contre `cwd` : lire
`./config.json` dépend de l’endroit d’où la commande est partie.

## Entrées et sorties

`process.stdin` est un flux d’octets : sans `setEncoding`, l’itération rend des
`Buffer`.

```js
process.stdin.setEncoding('utf8');
let body = '';
for await (const chunk of process.stdin) body += chunk;
```

`process.stdout.write(text)` rend un booléen : `false` signale un tampon plein, et
il faut attendre `drain` avant d’écrire davantage. `console.log` n’est qu’un
`write` suivi d’un `\n`. `process.stdout.isTTY` vaut `undefined` dans un pipe et
`true` dans un terminal : c’est ce qui décide des couleurs et des barres de
progression.

## Signaux

```js
process.on('SIGTERM', () => shutdown()); // arrêt propre demandé par le système
process.on('SIGINT', () => {});         // Ctrl-C
process.kill(pid, 0);                   // sonde : ne tue rien, lève ESRCH si absent
process.kill(pid, 'SIGTERM');           // le vrai envoi
```

`SIGTERM` et `SIGINT` se capturent, `SIGKILL` et `SIGSTOP` non : le noyau les
traite et ne remet jamais la main au processus. Sur Linux, `process.on('SIGKILL',
fn)` lève même `uv_signal_start EINVAL` à l’inscription.

## Le portrait

```js
process.platform; // 'linux', 'darwin', 'win32'
process.pid;      // un entier, unique tant que le processus vit
process.version;  // 'v24.22.3' (l’apk épinglé)
```

`platform` décrit la plateforme de Node, pas le marketing : Windows vaut `win32`,
y compris en 64 bits. Le code de sortie est lu par le shell : un script qui ne
pose rien sort en `0` même s’il a échoué.
