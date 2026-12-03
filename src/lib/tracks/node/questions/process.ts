import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Le fichier `app.js` est lancé par `node app.js --port 3000`. Que vaut `process.argv[2]` ?',
			en: 'The file `app.js` is started by `node app.js --port 3000`. What is `process.argv[2]`?'
		},
		["'--port'", "'3000'", "'app.js'", "'/srv/app.js'"],
		0,
		{
			fr: '`argv` commence par l’exécutable puis le script : les arguments du programme commencent à l’indice 2, donc `--port` avant `3000`.',
			en: '`argv` starts with the executable then the script: the program’s arguments start at index 2, so `--port` before `3000`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: '`process.env.PORT = 3000;` puis `typeof process.env.PORT` : que rend le `typeof` ?',
			en: '`process.env.PORT = 3000;` then `typeof process.env.PORT`: what does `typeof` return?'
		},
		["'string'", "'number'", "'undefined'", "'object'"],
		0,
		{
			fr: 'Un environnement ne transporte que du texte : l’affectation est convertie en chaîne, et il faut `Number(...)` pour récupérer un nombre.',
			en: 'An environment only carries text: the assignment is converted to a string, and `Number(...)` is what turns it back into a number.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Un script pose `process.exitCode = 1`, puis arme `setTimeout(fn, 50)`, et n’a rien d’autre en attente. Que se passe-t-il ?',
			en: 'A script sets `process.exitCode = 1`, then arms `setTimeout(fn, 50)`, with nothing else pending. What happens?'
		},
		[
			{ fr: '`fn` passe, puis le processus sort avec le code 1', en: '`fn` runs, then the process exits with code 1' },
			{
				fr: 'Le processus sort tout de suite avec le code 1, `fn` ne passe pas',
				en: 'The process exits at once with code 1, `fn` never runs'
			},
			{
				fr: 'Le processus sort avec le code 0 : `exitCode` est ignoré quand la boucle se vide',
				en: 'The process exits with code 0: `exitCode` is ignored when the loop drains'
			},
			{ fr: 'Une `TypeError` : `exitCode` attend une chaîne', en: 'A `TypeError`: `exitCode` expects a string' }
		],
		0,
		{
			fr: '`exitCode` fixe le code sans couper la boucle : le travail en attente va au bout et le code est lu à la sortie naturelle, quand `exit` coupe net.',
			en: '`exitCode` sets the code without cutting the loop short: pending work finishes and the code is read at the natural exit, where `exit` cuts at once.'
		}
	),
	q(
		'facile',
		{
			fr: 'Tu lances `node src/build.js` depuis `/srv`. Que rend `process.cwd()` ?',
			en: 'You run `node src/build.js` from `/srv`. What does `process.cwd()` return?'
		},
		['"/srv"', '"/srv/src"', '"/srv/src/build.js"', '"/usr/local/bin"'],
		0,
		{
			fr: '`cwd` est le dossier où la commande a été lancée, pas celui du fichier : pour le dossier du module il faut `import.meta.dirname`.',
			en: '`cwd` is the folder the command was launched from, not the file’s: the module folder is `import.meta.dirname`.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Sous Windows, que vaut `process.platform` ?',
			en: 'On Windows, what is `process.platform`?'
		},
		["'win32'", "'windows'", "'win64'", "'Windows'"],
		0,
		{
			fr: 'Les valeurs de `process.platform` sont celles de Node, pas celles du système : `win32` couvre les Windows 64 bits comme les 32.',
			en: '`process.platform` values are Node’s, not the system’s: `win32` covers 64-bit Windows as well as 32-bit.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `process.env.MODE` après `process.env.MODE = undefined;` ?',
			en: 'What is `process.env.MODE` after `process.env.MODE = undefined;`?'
		},
		["'undefined'", 'undefined', "'null'", "''"],
		0,
		{
			fr: 'L’affectation convertit en chaîne avant d’écrire : la variable existe et vaut le texte `undefined`, seul `delete process.env.MODE` la retire.',
			en: 'The assignment converts to a string before writing: the variable exists and holds the text `undefined`, only `delete process.env.MODE` removes it.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Tu lances `node ./bin/cli.js` depuis `/srv`. Que vaut `process.argv[1]` ?',
			en: 'You run `node ./bin/cli.js` from `/srv`. What is `process.argv[1]`?'
		},
		['"/srv/bin/cli.js"', "'./bin/cli.js'", "'cli.js'", '"/srv/cli.js"'],
		0,
		{
			fr: 'Node résout le script avant de le charger : `argv[1]` est le chemin absolu, jamais la chaîne tapée dans le terminal.',
			en: 'Node resolves the script before loading it: `argv[1]` is the absolute path, never the string typed in the terminal.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Tu lances `node --max-old-space-size=100 app.js --port 3000`. Où se trouve le drapeau `--max-old-space-size=100` ?',
			en: 'You run `node --max-old-space-size=100 app.js --port 3000`. Where is the `--max-old-space-size=100` flag?'
		},
		[
			{ fr: 'Dans `process.execArgv`, pas dans `process.argv`', en: 'In `process.execArgv`, not in `process.argv`' },
			{ fr: 'Dans `process.argv[2]`, juste avant `--port`', en: 'In `process.argv[2]`, right before `--port`' },
			{ fr: 'Dans `process.argv[1]`, avec le nom du script', en: 'In `process.argv[1]`, with the script name' },
			{
				fr: 'Nulle part : Node le consomme et le retire du processus',
				en: 'Nowhere: Node consumes it and removes it from the process'
			}
		],
		0,
		{
			fr: 'Les drapeaux de Node sont consommés au démarrage et rangés dans `execArgv` : `argv` ne garde que l’exécutable, le script et les arguments du programme.',
			en: 'Node’s own flags are consumed at startup and kept in `execArgv`: `argv` keeps only the executable, the script and the program’s arguments.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait `process.kill(pid, 0)` ?',
			en: 'What does `process.kill(pid, 0)` do?'
		},
		[
			{
				fr: 'Il n’envoie aucun signal : il vérifie que le processus existe et lève `ESRCH` sinon',
				en: 'It sends no signal: it checks that the process exists and raises `ESRCH` otherwise'
			},
			{ fr: 'Il termine le processus avec le signal numéro 0', en: 'It terminates the process with signal number 0' },
			{
				fr: 'Il rend `false` quand le processus est absent, sans lever',
				en: 'It returns `false` when the process is gone, without raising'
			},
			{ fr: 'Il attend la fin du processus visé', en: 'It waits for the target process to end' }
		],
		0,
		{
			fr: 'Le signal 0 est une sonde de vivacité, pas un signal : il ne passe que si le noyau trouve le pid et lève `ESRCH` quand il ne le trouve pas.',
			en: 'Signal 0 is a liveness probe, not a signal: it only succeeds when the kernel finds the pid, and raises `ESRCH` when it does not.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que reçoit-on dans `for await (const chunk of process.stdin)`, sans `setEncoding` ?',
			en: 'What do you receive in `for await (const chunk of process.stdin)`, without `setEncoding`?'
		},
		[
			{ fr: 'Un `Buffer`, pas une chaîne', en: 'A `Buffer`, not a string' },
			{ fr: 'Une chaîne déjà décodée en UTF-8', en: 'A string already decoded as UTF-8' },
			{ fr: 'Une ligne de texte, sans son `\\n`', en: 'One line of text, without its `\\n`' },
			{
				fr: '`undefined` : `stdin` n’est pas itérable de façon asynchrone',
				en: '`undefined`: `stdin` is not async iterable'
			}
		],
		0,
		{
			fr: 'Un flux lit des octets : sans encodage il rend des `Buffer`, et c’est `setEncoding("utf8")` qui transforme les morceaux en chaînes.',
			en: 'A stream reads bytes: without an encoding it hands out `Buffer`s, and `setEncoding("utf8")` is what turns the chunks into strings.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Un `try` installe un `finally` qui affiche `done`, puis le `try` appelle `process.exit(0)`. Qu’affiche le programme ?',
			en: 'A `try` installs a `finally` that logs `done`, then the `try` calls `process.exit(0)`. What does the program log?'
		},
		[
			{
				fr: 'Rien : `exit` ne déroule pas la pile, le `finally` ne passe pas',
				en: 'Nothing: `exit` does not unwind the stack, the `finally` never runs'
			},
			{ fr: '`done`, puis le processus sort', en: '`done`, then the process exits' },
			{
				fr: '`done`, puis Node rend la main une dernière fois',
				en: '`done`, then Node gets control back one last time'
			},
			{ fr: 'Une `Error` : `exit` dans un `try` est interdit', en: 'An `Error`: `exit` inside a `try` is forbidden' }
		],
		0,
		{
			fr: '`process.exit` quitte sur place, sans dérouler la pile : ni `finally`, ni code après l’appel ne repasse, ce qui est déjà en attente est perdu.',
			en: '`process.exit` leaves on the spot, without unwinding the stack: neither `finally` nor any code after the call runs again, and pending work is lost.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Sur Linux, `process.on("SIGKILL", fn)` : que se passe-t-il ?',
			en: 'On Linux, `process.on("SIGKILL", fn)`: what happens?'
		},
		[
			{
				fr: 'Une erreur à l’inscription, `uv_signal_start EINVAL` : `SIGKILL` ne s’intercepte pas',
				en: 'An error at registration, `uv_signal_start EINVAL`: `SIGKILL` cannot be caught'
			},
			{ fr: '`fn` passe juste avant que le processus meure', en: '`fn` runs right before the process dies' },
			{ fr: 'Node ignore l’écouteur en silence', en: 'Node silently ignores the listener' },
			{
				fr: '`fn` passe, puis le processus est tué quand même',
				en: '`fn` runs, then the process is killed anyway'
			}
		],
		0,
		{
			fr: '`SIGKILL` et `SIGSTOP` sont traités par le noyau et jamais remis au processus : libuv refuse d’installer l’écouteur, là où `SIGTERM` et `SIGINT` se capturent.',
			en: '`SIGKILL` and `SIGSTOP` are handled by the kernel and never handed to the process: libuv refuses to install the listener, where `SIGTERM` and `SIGINT` can be caught.'
		}
	)
];
