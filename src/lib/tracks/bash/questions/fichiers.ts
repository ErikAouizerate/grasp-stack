import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Un dossier contient `a.log` et `b.log`. Quels mots `find` reçoit-il dans `find . -name *.log` ?', en: 'A directory holds `a.log` and `b.log`. Which words does `find` receive in `find . -name *.log`?' },
		['-name a.log b.log', '-name *.log', "-name '*.log'", '-name a.log'],
		0,
		{ fr: 'Bash développe `*.log` avant de lancer `find` : sans guillemets le motif n\'arrive jamais tel quel, et deux fichiers font deux mots.', en: 'Bash expands `*.log` before running `find`: unquoted, the pattern never arrives as is, and two files make two words.' },
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Quelle ligne ne liste que les fichiers `.log`, et pas les dossiers qui portent ce nom ?', en: 'Which line lists only the `.log` files, not the directories with that name?' },
		["find . -type f -name '*.log'", "find . -name '*.log'", "find . -type d -name '*.log'", "find -type f '*.log'"],
		0,
		{ fr: '`-name` ne regarde pas le type : un dossier `vieux.log` sort aussi, et `-type f` est le filtre qui manque.', en: '`-name` ignores the type: a directory called `vieux.log` comes out too, and `-type f` is the missing filter.' },
		{ mono: true }
	),
	q(
		'facile',
		{ fr: '`find . -maxdepth 1 -name "*.log"` : qu\'est-ce que ça laisse de côté ?', en: '`find . -maxdepth 1 -name "*.log"`: what does it leave out?' },
		[
			{ fr: 'Les fichiers des sous-dossiers', en: 'The files in subdirectories' },
			{ fr: 'Rien, c\'est le comportement par défaut', en: 'Nothing, that is the default behaviour' },
			{ fr: 'Les fichiers cachés', en: 'The hidden files' },
			{ fr: 'Les fichiers du dossier courant', en: 'The files of the current directory' }
		],
		0,
		{ fr: 'Sans `-maxdepth`, `find` descend partout : `1` limite au dossier de départ et à ses enfants directs.', en: 'Without `-maxdepth`, `find` walks everything: `1` limits it to the starting directory and its direct children.' }
	),
	q(
		'facile',
		{ fr: 'Que fait `cp dossier cible` quand `dossier` est un répertoire non vide ?', en: 'What does `cp folder target` do when `folder` is a non-empty directory?' },
		[
			{ fr: 'Il refuse : `-r` manque', en: 'It refuses: `-r` is missing' },
			{ fr: 'Il copie le dossier et tout son contenu', en: 'It copies the directory and all its contents' },
			{ fr: 'Il copie les fichiers, sans les sous-dossiers', en: 'It copies the files, without the subdirectories' },
			{ fr: 'Il crée `cible` vide et s\'arrête là', en: 'It creates an empty `target` and stops there' }
		],
		0,
		{ fr: '`cp` sans `-r` saute le répertoire avec « omitting directory » et sort en erreur ; seule `cp -r` descend.', en: '`cp` without `-r` skips the directory with "omitting directory" and exits in error; only `cp -r` descends.' }
	),
	q(
		'facile',
		{ fr: 'Que vaut `basename "/a/b.txt" .txt` ?', en: 'What is `basename "/a/b.txt" .txt`?' },
		['b', 'b.txt', '/a/b', '/a'],
		0,
		{ fr: 'Le second argument retire le suffixe : le chemin est réduit au nom de base, puis `.txt` tombe.', en: 'The second argument strips the suffix: the path is reduced to the base name, then `.txt` falls off.' },
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Dans `find . -name "*.log" -exec rm {} \\;`, que change un `+` à la place de `\\;` ?', en: 'In `find . -name "*.log" -exec rm {} \\;`, what changes with a `+` instead of `\\;`?' },
		[
			{ fr: '`\\;` lance une commande par fichier, `+` les groupe en une seule', en: '`\\;` runs one command per file, `+` batches them into one' },
			{ fr: '`+` supprime aussi les sous-dossiers', en: '`+` deletes the subdirectories too' },
			{ fr: '`\\;` est plus rapide, `+` garde l\'ordre', en: '`\\;` is faster, `+` keeps the order' },
			{ fr: 'Rien : `+` est un alias de `\\;`', en: 'Nothing: `+` is an alias of `\\;`' }
		],
		0,
		{ fr: 'Le terminator choisit le mode : un processus par fichier avec `\\;`, un seul avec tous les noms avec `+`.', en: 'The terminator picks the mode: one process per file with `\\;`, a single one with all the names with `+`.' }
	),
	q(
		'moyen',
		{ fr: 'Un fichier s\'appelle `a b.log`. Quelle ligne le passe à `rm` en un seul argument ?', en: 'A file is called `a b.log`. Which line hands it to `rm` as a single argument?' },
		['find . -print0 | xargs -0 rm', 'find . | xargs rm', "find . | xargs -d '\\n' rm", 'find . -print0 | xargs rm'],
		0,
		{ fr: '`-0` des deux côtés : `-print0` sépare par l\'octet nul et `xargs -0` coupe là, alors que `-d` n\'existe pas dans BusyBox.', en: '`-0` on both sides: `-print0` separates on the null byte and `xargs -0` splits there, whereas `-d` does not exist in BusyBox.' },
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: '`f=-r`, puis `rm "$f"` : que fait `rm` ?', en: '`f=-r`, then `rm "$f"`: what does `rm` do?' },
		[
			{ fr: 'Il échoue : `-r` est lu comme une option, les guillemets n\'y changent rien', en: 'It fails: `-r` is read as an option, quotes change nothing' },
			{ fr: 'Il supprime le fichier nommé `-r`', en: 'It deletes the file named `-r`' },
			{ fr: 'Il supprime le dossier courant et tout son contenu', en: 'It deletes the current directory and everything in it' },
			{ fr: 'Il supprime le fichier : le nom est normalisé en `./-r`', en: 'It deletes the file: the name is normalised to `./-r`' }
		],
		0,
		{ fr: 'Le shell retire les guillemets avant d\'appeler `rm` : seul un préfixe comme `--` ou `./` change le premier caractère que voit l\'outil.', en: 'The shell strips the quotes before calling `rm`: only a prefix such as `--` or `./` changes the first character the tool sees.' }
	),
	q(
		'moyen',
		{ fr: 'Que vaut `dirname a.txt` ?', en: 'What is `dirname a.txt`?' },
		['.', 'a.txt', './', '/'],
		0,
		{ fr: 'Sans barre oblique, le dossier parent est le dossier courant, que `dirname` écrit `.` et non une chaîne vide.', en: 'With no slash, the parent directory is the current one, which `dirname` writes as `.`, not as an empty string.' },
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: '`d=$(mktemp -d)` : quelle ligne nettoie `$d` en sortant, succès comme échec ?', en: '`d=$(mktemp -d)`: which line cleans `$d` up on exit, success or failure?' },
		["trap 'rm -rf \"$d\"' EXIT", "trap 'rm -rf \"$d\"' ERR", 'rm -rf "$d"', "trap 'rmdir \"$d\"' EXIT"],
		0,
		{ fr: '`EXIT` tourne à chaque sortie du shell, `ERR` seulement quand une commande échoue, et `rmdir` laisse tout dès que le dossier contient un fichier.', en: '`EXIT` runs on every exit of the shell, `ERR` only when a command fails, and `rmdir` gives up as soon as the directory holds a file.' },
		{ mono: true }
	),
	q(
		'difficile',
		{ fr: '`printf "a b\\n" | xargs rm` : combien d\'arguments `rm` reçoit-il ?', en: '`printf "a b\\n" | xargs rm`: how many arguments does `rm` receive?' },
		[
			{ fr: 'Deux arguments : `a` puis `b`', en: 'Two arguments: `a` then `b`' },
			{ fr: 'Un seul argument : `a b`', en: 'A single argument: `a b`' },
			{ fr: 'Aucun : `xargs` ne lit que des noms de fichiers', en: 'None: `xargs` only reads file names' },
			{ fr: 'Trois : `a`, `b` et la fin de ligne', en: 'Three: `a`, `b` and the end of line' }
		],
		0,
		{ fr: '`xargs` découpe sur les blancs et retire les guillemets qu\'il reconnaît : sans `-0`, un nom avec une espace devient deux arguments.', en: '`xargs` splits on blanks and strips the quotes it recognises: without `-0`, a name with a space becomes two arguments.' }
	),
	q(
		'difficile',
		{ fr: '`find . -printf "%s %p\\n"` dans ce bac à sable : que se passe-t-il ?', en: '`find . -printf "%s %p\\n"` in this sandbox: what happens?' },
		[
			{ fr: '`find` refuse : BusyBox n\'a pas `-printf`', en: '`find` refuses: BusyBox has no `-printf`' },
			{ fr: 'Il affiche la taille puis le chemin de chaque fichier', en: 'It prints the size then the path of each file' },
			{ fr: 'Il ignore l\'option et liste les chemins', en: 'It ignores the option and lists the paths' },
			{ fr: 'Il affiche les tailles, mais sans les chemins', en: 'It prints the sizes, but without the paths' }
		],
		0,
		{ fr: 'Les applets sont ceux de BusyBox : `-printf`, comme `xargs -d`, est une option GNU et il faut passer par `-exec stat -c "%s %n" {} \\;`.', en: 'The applets are BusyBox ones: `-printf`, like `xargs -d`, is a GNU option and you have to go through `-exec stat -c "%s %n" {} \\;`.' }
	)
];
