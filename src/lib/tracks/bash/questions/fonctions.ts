import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Que fait `greet; greet() { echo hi; }` ?',
			en: 'What does `greet; greet() { echo hi; }` do?'
		},
		[
			{
				fr: '`greet: command not found`, puis la fonction est définie',
				en: '`greet: command not found`, then the function is defined'
			},
			{
				fr: '`hi` : le shell lit tout le script avant de l’exécuter',
				en: '`hi`: the shell reads the whole script before running it'
			},
			{
				fr: 'une erreur de syntaxe : la fonction n’existe pas encore',
				en: 'a syntax error: the function does not exist yet'
			},
			{
				fr: '`hi` : une fonction existe dès qu’elle est écrite dans le fichier',
				en: '`hi`: a function exists as soon as it is written in the file'
			}
		],
		0,
		{
			fr: 'Une définition est une commande comme une autre : elle n’agit qu’à la ligne où le shell l’exécute, pas au chargement du fichier.',
			en: 'A definition is a command like any other: it acts on the line where the shell runs it, not when the file is loaded.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que vaut `f() { return 1; echo after; }; f; echo $?` ?',
			en: 'What does `f() { return 1; echo after; }; f; echo $?` print?'
		},
		[
			{ fr: '`1` : `echo after` ne s’exécute jamais', en: '`1`: `echo after` never runs' },
			{ fr: '`after` puis `1`', en: '`after` then `1`' },
			{ fr: '`0` : `$?` est celui de `echo`', en: '`0`: `$?` is `echo`’s' },
			{ fr: '`1` puis `after`', en: '`1` then `after`' }
		],
		0,
		{
			fr: '`return` quitte la fonction sur place : `echo after` est du code mort, et `$?` garde `1`.',
			en: '`return` leaves the function on the spot: `echo after` is dead code, and `$?` keeps `1`.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que vaut `f() { false; true; }; f; echo $?` ?',
			en: 'What does `f() { false; true; }; f; echo $?` print?'
		},
		['0', '1', '2', '127'],
		0,
		{
			fr: 'Le statut d’une fonction est celui de sa dernière commande : l’échec du milieu ne remonte pas.',
			en: 'A function’s status is its last command’s: a failure in the middle never surfaces.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que fait `f() { echo in; exit 1; }; f; echo after` ?',
			en: 'What does `f() { echo in; exit 1; }; f; echo after` do?'
		},
		[
			{
				fr: 'affiche `in`, puis le script s’arrête avec le statut 1',
				en: 'prints `in`, then the script stops with status 1'
			},
			{ fr: 'affiche `in` puis `after`, statut 1', en: 'prints `in` then `after`, status 1' },
			{
				fr: 'affiche `in`, puis rend la main à l’appelant',
				en: 'prints `in`, then hands control back to the caller'
			},
			{ fr: 'affiche `in` puis `after`, statut 0', en: 'prints `in` then `after`, status 0' }
		],
		0,
		{
			fr: '`exit` termine le shell courant, fonction ou pas ; seul `return` rend la main à l’appelant.',
			en: '`exit` ends the current shell, function or not; only `return` hands control back to the caller.'
		}
	),
	q(
		'facile',
		{
			fr: 'Avec `v=9`, que vaut `f() { local v; echo $v; }; f` ?',
			en: 'With `v=9`, what does `f() { local v; echo $v; }; f` print?'
		},
		[
			{ fr: 'une ligne vide', en: 'an empty line' },
			'`9`',
			'`v`',
			{ fr: 'une erreur : `v` est déjà définie', en: 'an error: `v` is already set' }
		],
		0,
		{
			fr: '`local v` sans valeur crée une variable vide qui masque celle de l’appelant pendant toute la fonction.',
			en: '`local v` with no value creates an empty variable that hides the caller’s for the whole function.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `g() { printf "[%s]" "$1"; }; f() { g $@; }; f "a b"` ?',
			en: 'What does `g() { printf "[%s]" "$1"; }; f() { g $@; }; f "a b"` print?'
		},
		['[a]', '[a b]', '[a][b]', '[]'],
		0,
		{
			fr: '`$@` sans guillemets est redécoupé : `a b` arrive chez `g` en deux mots, là où `"$@"` le garderait entier.',
			en: 'Bare `$@` is split again: `a b` reaches `g` as two words, where `"$@"` would keep it whole.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `set -- a b c; IFS=-; echo "$*"` ?',
			en: 'What does `set -- a b c; IFS=-; echo "$*"` print?'
		},
		['a-b-c', 'a b c', 'abc', 'a:b:c'],
		0,
		{
			fr: '`"$*"` joint les paramètres avec le premier caractère de `IFS`, lu au moment de l’expansion.',
			en: '`"$*"` joins the parameters with the first character of `IFS`, read at expansion time.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `set -- x y z; f() { echo $#; }; f a` ?',
			en: 'What does `set -- x y z; f() { echo $#; }; f a` print?'
		},
		['1', '3', '4', '0'],
		0,
		{
			fr: 'Une fonction a ses propres paramètres : `$#` compte ceux de l’appel, pas ceux du script.',
			en: 'A function has its own parameters: `$#` counts the call’s, not the script’s.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: 'Que vaut `f() { shift; echo $#; }; set -- a b; f x; echo $#` ?',
			en: 'What does `f() { shift; echo $#; }; set -- a b; f x; echo $#` print?'
		},
		[
			{ fr: '`0`, puis `2`', en: '`0`, then `2`' },
			{ fr: '`0`, puis `0` : `shift` vide aussi le script', en: '`0`, then `0`: `shift` empties the script too' },
			{ fr: '`1`, puis `2`', en: '`1`, then `2`' },
			{ fr: '`1`, puis `1`', en: '`1`, then `1`' }
		],
		0,
		{
			fr: '`shift` ne décale que les paramètres de la fonction ; ceux du script restent intacts.',
			en: '`shift` only shifts the function’s parameters; the script’s stay untouched.'
		}
	),
	q(
		'moyen',
		{
			fr: '`lib.sh` définit `f`. Que fait `bash ./lib.sh; f` ?',
			en: '`lib.sh` defines `f`. What does `bash ./lib.sh; f` do?'
		},
		[
			{
				fr: '`f: command not found` : le fichier tourne dans un autre shell',
				en: '`f: command not found`: the file runs in another shell'
			},
			{
				fr: 'affiche `hi` : le fichier est lu par le shell courant',
				en: 'prints `hi`: the current shell reads the file'
			},
			{
				fr: 'affiche `hi`, puis une erreur de syntaxe',
				en: 'prints `hi`, then a syntax error'
			},
			{
				fr: 'une erreur : `bash` refuse un fichier sans shebang',
				en: 'an error: `bash` refuses a file with no shebang'
			}
		],
		0,
		{
			fr: '`bash ./lib.sh` ouvre un shell enfant : la fonction meurt avec lui, là où `source ./lib.sh` la garde dans le shell appelant.',
			en: '`bash ./lib.sh` opens a child shell: the function dies with it, where `source ./lib.sh` keeps it in the calling shell.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Avec `set -e`, que fait `f() { false; echo reached; }; if f; then echo ok; fi` ?',
			en: 'Under `set -e`, what does `f() { false; echo reached; }; if f; then echo ok; fi` do?'
		},
		[
			{
				fr: 'affiche `reached` puis `ok` : le `if` désarme `set -e` dans la fonction',
				en: 'prints `reached` then `ok`: the `if` disarms `set -e` inside the function'
			},
			{ fr: 's’arrête sur `false`, sans rien afficher', en: 'stops on `false`, printing nothing' },
			{ fr: 'affiche `ok` seulement', en: 'prints `ok` only' },
			{ fr: 'affiche `reached`, puis s’arrête sur `false`', en: 'prints `reached`, then stops on `false`' }
		],
		0,
		{
			fr: 'Une commande dont le statut est testé échappe à `set -e`, et tout le corps de la fonction hérite de cette exemption.',
			en: 'A command whose status is tested escapes `set -e`, and the whole function body inherits that exemption.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `f() { local n=$1; [ "$n" -eq 0 ] && return; f $((n-1)); echo $n; }; f 2` ?',
			en: 'What does `f() { local n=$1; [ "$n" -eq 0 ] && return; f $((n-1)); echo $n; }; f 2` print?'
		},
		[
			{ fr: '`1` puis `2`', en: '`1` then `2`' },
			{
				fr: '`0` puis `0` : les appels partagent la même variable',
				en: '`0` then `0`: the calls share the same variable'
			},
			{ fr: '`2` puis `1`', en: '`2` then `1`' },
			{ fr: '`1` puis `1`', en: '`1` then `1`' }
		],
		0,
		{
			fr: '`local` donne à chaque appel sa propre `n` ; sans lui, la récursion écrase la valeur de l’appelant et tous les `echo` affichent la même.',
			en: '`local` gives every call its own `n`; without it, the recursion overwrites the caller’s value and every `echo` prints the same one.'
		}
	)
];
