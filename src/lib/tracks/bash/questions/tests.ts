import type { QuestionSeed } from '../../../types.ts';
import { q } from './helpers.ts';

export const questions: QuestionSeed[] = [
	q(
		'facile',
		{ fr: '`p=/tmp`. Que renvoie `[ -f "$p" ]` ?', en: '`p=/tmp`. What does `[ -f "$p" ]` return?' },
		[
			{ fr: 'Faux : `-f` exige un fichier régulier', en: 'False: `-f` requires a regular file' },
			{ fr: 'Vrai : le chemin existe', en: 'True: the path exists' },
			{ fr: 'Vrai : `/tmp` est lisible', en: 'True: `/tmp` is readable' },
			{ fr: 'Une erreur : `-f` refuse les répertoires', en: 'An error: `-f` rejects directories' }
		],
		0,
		{
			fr: '`-f` teste le type, pas l’existence : pour un répertoire il faut `-d`, et `-e` pour « quelque chose est là ».',
			en: '`-f` tests the type, not existence: a directory needs `-d`, and `-e` only asks for "something is there".'
		}
	),
	q(
		'facile',
		{
			fr: '`ln -s /nope link`, puis `[ -e link ]`, `[ -f link ]`, `[ -L link ]`. Lequel réussit ?',
			en: '`ln -s /nope link`, then `[ -e link ]`, `[ -f link ]`, `[ -L link ]`. Which one succeeds?'
		},
		['`[ -L link ]`', '`[ -e link ]`', '`[ -f link ]`', '`[ -s link ]`'],
		0,
		{
			fr: '`-e` et `-f` suivent le lien et échouent sur une cible absente ; `-L` teste le lien lui-même.',
			en: '`-e` and `-f` follow the link and fail on a missing target; `-L` tests the link itself.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{ fr: '`f=notes.txt`. Que vaut `[[ $f = *.txt ]]` ?', en: '`f=notes.txt`. What is `[[ $f = *.txt ]]`?' },
		[
			{ fr: 'Vrai : le membre de droite est un motif', en: 'True: the right-hand side is a pattern' },
			{ fr: 'Faux : `[[ ]]` compare les chaînes à l’identique', en: 'False: `[[ ]]` compares strings literally' },
			{ fr: 'Une erreur : `*` n’est pas un opérateur', en: 'An error: `*` is not an operator' },
			{
				fr: 'Vrai seulement si `notes.txt` existe dans le répertoire',
				en: 'True only if `notes.txt` exists in the directory'
			}
		],
		0,
		{
			fr: 'Dans `[[ ]]`, `=` et `==` filtrent par motif : aucun fichier n’est ouvert, seul le nom compte.',
			en: 'Inside `[[ ]]`, `=` and `==` match patterns: no file is opened, only the name matters.'
		}
	),
	q(
		'facile',
		{
			fr: '`false; echo done; if [ $? -eq 0 ]; then` : quelle branche s’exécute ?',
			en: '`false; echo done; if [ $? -eq 0 ]; then`: which branch runs?'
		},
		[
			{ fr: 'Le `then` : `$?` est celui de `echo`', en: 'The `then` branch: `$?` is `echo`’s status' },
			{ fr: 'Le `else` : `false` a échoué', en: 'The `else` branch: `false` failed' },
			{
				fr: 'Aucune : `$?` reste à 1 après un échec',
				en: 'Neither: `$?` stays at 1 after a failure'
			},
			{ fr: 'Une erreur : `$?` est vide ici', en: 'An error: `$?` is empty here' }
		],
		0,
		{
			fr: '`$?` ne retient que le dernier statut : chaque commande, `echo` compris, l’écrase.',
			en: '`$?` only keeps the latest status: every command, `echo` included, overwrites it.'
		}
	),
	q(
		'facile',
		{ fr: '`a=1; b=2`. Que fait `[ -n $a && -n $b ]` ?', en: '`a=1; b=2`. What does `[ -n $a && -n $b ]` do?' },
		[
			{
				fr: 'Deux commandes : `[ -n 1` puis `-n 2 ]` ; les deux échouent',
				en: 'Two commands: `[ -n 1` then `-n 2 ]`; both fail'
			},
			{ fr: 'Un seul test, et il est vrai', en: 'One single test, and it is true' },
			{ fr: 'Un seul test, et il est faux', en: 'One single test, and it is false' },
			{
				fr: 'Une erreur de syntaxe du shell : rien ne s’exécute',
				en: 'A shell syntax error: nothing runs'
			}
		],
		0,
		{
			fr: '`[` est une commande : `&&` coupe la ligne avant qu’elle reçoive son `]` ; c’est `[[ ]]`, mot-clé du shell, qui accepte `&&`.',
			en: '`[` is a command: `&&` cuts the line before it gets its `]`; `&&` works inside `[[ ]]`, a shell keyword.'
		}
	),
	q(
		'moyen',
		{ fr: '`[ 10 > 9 ]`. Que se passe-t-il ?', en: '`[ 10 > 9 ]`. What happens?' },
		[
			{ fr: 'Vrai, et un fichier nommé `9` est créé', en: 'True, and a file named `9` is created' },
			{ fr: 'Faux : « 10 » vient avant « 9 »', en: 'False: "10" comes before "9"' },
			{ fr: 'Vrai : `[` compare les nombres', en: 'True: `[` compares numbers' },
			{ fr: 'Une erreur : `>` n’est pas un opérateur de `[`', en: 'An error: `>` is not an operator of `[`' }
		],
		0,
		{
			fr: 'Dans `[ ]`, `>` est une redirection : le test ne reçoit que `10`, donc vrai, et la sortie part dans un fichier `9`.',
			en: 'Inside `[ ]`, `>` is a redirection: the test only receives `10`, hence true, and the output goes into a file named `9`.'
		}
	),
	q(
		'moyen',
		{ fr: '`[[ 10 > 9 ]]`. Que vaut ce test ?', en: '`[[ 10 > 9 ]]`. What is this test worth?' },
		[
			{
				fr: 'Faux : `>` compare les chaînes caractère par caractère',
				en: 'False: `>` compares strings character by character'
			},
			{ fr: 'Vrai : 10 est plus grand que 9', en: 'True: 10 is greater than 9' },
			{ fr: 'Vrai : `>` compare les longueurs', en: 'True: `>` compares lengths' },
			{ fr: 'Une erreur : `>` demande `-gt`', en: 'An error: `>` requires `-gt`' }
		],
		0,
		{
			fr: 'Dans `[[ ]]`, `>` est bien une comparaison, mais textuelle : `1` passe avant `9`, donc faux — `-gt` pour les nombres.',
			en: 'Inside `[[ ]]`, `>` is a real comparison, but textual: `1` sorts before `9`, so false — use `-gt` for numbers.'
		}
	),
	q(
		'moyen',
		{
			fr: '`v=42; [[ $v =~ "^[0-9]+$" ]]`. Que vaut le test ?',
			en: '`v=42; [[ $v =~ "^[0-9]+$" ]]`. What is the test worth?'
		},
		[
			{ fr: 'Faux : la regex citée est comparée littéralement', en: 'False: the quoted regex is matched literally' },
			{ fr: 'Vrai : `42` correspond au motif', en: 'True: `42` matches the pattern' },
			{ fr: 'Une erreur : `=~` refuse les guillemets', en: 'An error: `=~` rejects quotation marks' },
			{ fr: 'Vrai : `$` est lu comme fin de ligne', en: 'True: `$` is read as end of line' }
		],
		0,
		{
			fr: 'Guillemeter le motif désactive la regex : `=~` cherche la chaîne `^[0-9]+$` telle quelle et `BASH_REMATCH` reste vide.',
			en: 'Quoting the pattern disables the regex: `=~` looks for the literal string `^[0-9]+$` and `BASH_REMATCH` stays empty.'
		}
	),
	q(
		'moyen',
		{
			fr: '`n=0; if (( n++ )); then echo ok; else echo ko; fi`. Qu’affiche ce code ?',
			en: '`n=0; if (( n++ )); then echo ok; else echo ko; fi`. What does this code print?'
		},
		[
			{ fr: '`ko`, et `n` vaut 1', en: '`ko`, and `n` is 1' },
			{ fr: '`ok`, et `n` vaut 1', en: '`ok`, and `n` is 1' },
			{ fr: '`ko`, et `n` reste à 0', en: '`ko`, and `n` stays 0' },
			{ fr: '`ok`, et `n` vaut 0', en: '`ok`, and `n` is 0' }
		],
		0,
		{
			fr: '`n++` renvoie l’ancienne valeur : l’expression vaut 0, donc le statut est 1, et `n` a déjà été incrémenté.',
			en: '`n++` yields the old value: the expression is 0, so the status is 1, and `n` has already been incremented.'
		},
		{ mono: true }
	),
	q(
		'moyen',
		{
			fr: '`x="a b c"; if [ -z $x ]; then echo vide; else echo plein; fi`. Qu’affiche ce code ?',
			en: '`x="a b c"; if [ -z $x ]; then echo vide; else echo plein; fi`. What does this code print?'
		},
		[
			{ fr: '`plein`, après `[: too many arguments`', en: '`plein`, after `[: too many arguments`' },
			'`vide`',
			{ fr: '`plein`, avec le statut 1', en: '`plein`, with status 1' },
			{ fr: '`vide`, avec le statut 2', en: '`vide`, with status 2' }
		],
		0,
		{
			fr: 'Sans guillemets `$x` donne trois mots : `[` reçoit trop d’arguments et renvoie 2, donc le `else` passe.',
			en: 'Unquoted `$x` gives three words: `[` receives too many arguments and returns 2, so the `else` branch runs.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: '`x=abc; if (( x > 0 )); then echo ok; else echo ko; fi`. Qu’affiche ce code ?',
			en: '`x=abc; if (( x > 0 )); then echo ok; else echo ko; fi`. What does this code print?'
		},
		[
			{
				fr: '`ko` : dans `(( ))`, `abc` est un nom de variable, donc 0',
				en: '`ko`: inside `(( ))`, `abc` is a variable name, hence 0'
			},
			{ fr: 'Une erreur : `abc` n’est pas un entier', en: 'An error: `abc` is not an integer' },
			{ fr: '`ok` : toute chaîne non vide vaut 1', en: '`ok`: every non-empty string is 1' },
			{ fr: '`ok` : `abc` est lu comme son code ASCII', en: '`ok`: `abc` is read as its ASCII code' }
		],
		0,
		{
			fr: 'L’arithmétique bash lit les noms de variables et met les inconnues à 0 : `(( ))` ne vérifie jamais qu’une entrée est un nombre.',
			en: 'Bash arithmetic reads variable names and treats unknown ones as 0: `(( ))` never checks that an input is a number.'
		}
	),
	q(
		'difficile',
		{
			fr: '`ln -s /etc/hostname f`. Que valent `[ -f f ]` et `[ -L f ]` ?',
			en: '`ln -s /etc/hostname f`. What are `[ -f f ]` and `[ -L f ]` worth?'
		},
		[
			{ fr: 'Les deux sont vrais', en: 'Both are true' },
			{ fr: '`[ -f f ]` vrai, `[ -L f ]` faux', en: '`[ -f f ]` true, `[ -L f ]` false' },
			{ fr: '`[ -L f ]` vrai, `[ -f f ]` faux', en: '`[ -L f ]` true, `[ -f f ]` false' },
			{ fr: 'Les deux sont faux', en: 'Both are false' }
		],
		0,
		{
			fr: '`-f` suit le lien et voit la cible, `-L` regarde le lien lui-même : les deux tests décrivent la même entrée.',
			en: '`-f` follows the link and sees the target, `-L` looks at the link itself: both tests describe the same entry.'
		},
		{ mono: true }
	)
];
