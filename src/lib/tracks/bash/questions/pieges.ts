import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{
			fr: 'Dans un dossier qui contient `a.txt` et `b.txt`, que vaut `f() { echo $1; }; f "*"` ?',
			en: 'In a directory holding `a.txt` and `b.txt`, what does `f() { echo $1; }; f "*"` print?'
		},
		[
			{ fr: '`a.txt b.txt` : le mot est globé', en: '`a.txt b.txt`: the word is globbed' },
			'`*`',
			{ fr: '`f "*"` : les guillemets manquent', en: '`f "*"`: the quotes are missing' },
			{
				fr: 'rien : `*` ne correspond à rien dans une fonction',
				en: 'nothing: `*` matches nothing inside a function'
			}
		],
		0,
		{
			fr: 'Les guillemets de l’appelant ont sauté avant l’appel : `$1` nu est un mot que le shell découpe et globe de nouveau.',
			en: 'The caller’s quotes were gone before the call: bare `$1` is a word the shell splits and globs again.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que fait `cd /nowhere; rm -rf ./*` ?',
			en: 'What does `cd /nowhere; rm -rf ./*` do?'
		},
		[
			{
				fr: '`cd` échoue, et `rm` vide le dossier courant',
				en: '`cd` fails, and `rm` empties the current directory'
			},
			{ fr: '`cd` échoue et le script s’arrête', en: '`cd` fails and the script stops' },
			{ fr: '`cd` échoue, et `rm` vide `/nowhere`', en: '`cd` fails, and `rm` empties `/nowhere`' },
			{
				fr: 'rien : `*` ne s’étend pas après un échec',
				en: 'nothing: `*` does not expand after a failure'
			}
		],
		0,
		{
			fr: 'Un échec n’arrête pas le script : sans `|| exit 1`, la commande suivante tourne dans le dossier d’avant.',
			en: 'A failure does not stop the script: without `|| exit 1`, the next command runs in the previous directory.'
		}
	),
	q(
		'facile',
		{
			fr: 'Que fait `for f in $(ls)` dans un dossier qui contient un fichier nommé `a b.txt` ?',
			en: 'What does `for f in $(ls)` do in a directory holding a file named `a b.txt`?'
		},
		[
			{
				fr: 'deux tours : `a` et `b.txt`',
				en: 'two iterations: `a` and `b.txt`'
			},
			{
				fr: 'un tour par fichier, avec le nom complet',
				en: 'one iteration per file, with the full name'
			},
			{ fr: 'un seul tour, avec `a b.txt`', en: 'a single iteration, with `a b.txt`' },
			{ fr: 'une erreur : `ls` ne gère pas les espaces', en: 'an error: `ls` cannot handle spaces' }
		],
		0,
		{
			fr: '`$(ls)` est une chaîne que le shell redécoupe sur `IFS` : le nom est cassé à l’espace, et globé en prime.',
			en: '`$(ls)` is a string the shell splits on `IFS`: the name is broken at the space, and globbed on top of that.'
		}
	),
	q(
		'facile',
		{
			fr: 'La ligne reçue par `read v` est `a\\tb`. Que vaut `printf "[%s]" "$v"` ?',
			en: 'The line `read v` consumed is `a\\tb`. What does `printf "[%s]" "$v"` print?'
		},
		['[atb]', '[a\\tb]', '[a b]', '[a]'],
		0,
		{
			fr: 'Sans `-r`, `read` interprète l’antislash et l’efface : `read -r` garde la ligne telle quelle.',
			en: 'Without `-r`, `read` interprets the backslash and drops it: `read -r` keeps the line as it is.'
		},
		{ mono: true }
	),
	q(
		'facile',
		{
			fr: 'Que laisse `sort data.txt > data.txt` ?',
			en: 'What does `sort data.txt > data.txt` leave behind?'
		},
		[
			{ fr: 'un fichier vide', en: 'an empty file' },
			{ fr: 'le fichier trié', en: 'the file, sorted' },
			{ fr: 'le fichier trié deux fois', en: 'the file, sorted twice' },
			{
				fr: 'une erreur : `sort` refuse la même entrée et sortie',
				en: 'an error: `sort` refuses the same input and output'
			}
		],
		0,
		{
			fr: 'Le shell vide le fichier avant que `sort` l’ouvre : il lit zéro ligne et en écrit zéro.',
			en: 'The shell truncates the file before `sort` opens it: it reads zero lines and writes zero.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que garde `x=$(printf "a\\n\\n\\n")` ?',
			en: 'What does `x=$(printf "a\\n\\n\\n")` keep?'
		},
		[
			{
				fr: '`a` seul : les fins de ligne finales sont retirées',
				en: '`a` alone: the trailing newlines are stripped'
			},
			{ fr: '`a` suivi de trois fins de ligne', en: '`a` followed by three newlines' },
			{ fr: '`a` suivi d’une fin de ligne', en: '`a` followed by one newline' },
			{
				fr: 'rien : `$(...)` ne garde que la première ligne',
				en: 'nothing: `$(...)` only keeps the first line'
			}
		],
		0,
		{
			fr: 'La substitution de commande retire toutes les fins de ligne finales : pour les compter, garde le fichier ou ajoute un marqueur.',
			en: 'Command substitution strips every trailing newline: to count them, keep the file or add a marker.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que fait `false; echo hi > /dev/null; if [ $? -eq 0 ]; then echo ok; fi` ?',
			en: 'What does `false; echo hi > /dev/null; if [ $? -eq 0 ]; then echo ok; fi` do?'
		},
		[
			{
				fr: 'affiche `ok` : `$?` est celui de `echo`, pas de `false`',
				en: 'prints `ok`: `$?` is `echo`’s, not `false`’s'
			},
			{ fr: 'n’affiche rien : `false` a échoué', en: 'prints nothing: `false` failed' },
			{ fr: 'affiche `hi` puis `ok`', en: 'prints `hi` then `ok`' },
			{ fr: 'une erreur : `$?` est vide', en: 'an error: `$?` is empty' }
		],
		0,
		{
			fr: '`$?` est écrasé par la moindre commande : teste juste après, ou range le statut dans une variable.',
			en: '`$?` is overwritten by any command: test right after, or store the status in a variable.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Que lance `rm -rf "$dir/"` quand `dir` est vide ?',
			en: 'What does `rm -rf "$dir/"` run when `dir` is empty?'
		},
		[
			'`rm -rf /`',
			{
				fr: '`rm -rf ""` : les guillemets gardent un mot vide',
				en: '`rm -rf ""`: the quotes keep an empty word'
			},
			'`rm -rf ./`',
			{
				fr: 'une erreur : `rm` refuse une cible vide',
				en: 'an error: `rm` refuses an empty target'
			}
		],
		0,
		{
			fr: 'La barre oblique est collée au mot : `"$dir/"` avec `dir` vide donne `/`, et les guillemets n’y changent rien.',
			en: 'The slash is glued to the word: `"$dir/"` with `dir` empty yields `/`, and quoting changes nothing.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Dans un dossier sans aucun `.log`, que fait `for f in *.log; do echo "$f"; done` ?',
			en: 'In a directory with no `.log` file at all, what does `for f in *.log; do echo "$f"; done` do?'
		},
		[
			{ fr: 'un tour, et affiche `*.log`', en: 'one iteration, printing `*.log`' },
			{ fr: 'zéro tour', en: 'zero iterations' },
			{ fr: 'un tour, et affiche une ligne vide', en: 'one iteration, printing an empty line' },
			{
				fr: 'une erreur : le motif ne correspond à rien',
				en: 'an error: the pattern matches nothing'
			}
		],
		0,
		{
			fr: 'Un glob sans correspondance reste un mot littéral : teste `[ -e "$f" ]` dans le corps, ou active `shopt -s nullglob`.',
			en: 'A glob with no match stays a literal word: test `[ -e "$f" ]` in the body, or turn on `shopt -s nullglob`.'
		}
	),
	q(
		'moyen',
		{
			fr: 'Avec `x="a b"`, que vaut `[ -z $x ]; echo $?` ?',
			en: 'With `x="a b"`, what does `[ -z $x ]; echo $?` print?'
		},
		['2', '1', '0', '127'],
		0,
		{
			fr: 'Sans guillemets, `[` reçoit trois mots et proteste : un `if` prend alors silencieusement la branche `else`.',
			en: 'Unquoted, `[` receives three words and complains: an `if` then silently takes the `else` branch.'
		},
		{ mono: true }
	),
	q(
		'difficile',
		{
			fr: 'Avec `set -e`, que fait `grep x /nowhere | wc -l; echo after` ?',
			en: 'Under `set -e`, what does `grep x /nowhere | wc -l; echo after` do?'
		},
		[
			{
				fr: 'affiche `0` puis `after` : seul le dernier maillon compte',
				en: 'prints `0` then `after`: only the last link counts'
			},
			{
				fr: 's’arrête sur `grep`, sans afficher `after`',
				en: 'stops on `grep`, never printing `after`'
			},
			{ fr: 'affiche une erreur, sans `0`', en: 'prints an error, without `0`' },
			{
				fr: 'affiche `0`, puis s’arrête sur le statut de `grep`',
				en: 'prints `0`, then stops on `grep`’s status'
			}
		],
		0,
		{
			fr: 'Un pipe rend le statut de sa dernière commande : sans `pipefail`, l’échec de `grep` ne remonte pas.',
			en: 'A pipe returns its last command’s status: without `pipefail`, `grep`’s failure never surfaces.'
		}
	),
	q(
		'difficile',
		{
			fr: 'Que vaut `data="a:b"; IFS=:; for x in $data; do printf "[%s]" "$x"; done` ?',
			en: 'What does `data="a:b"; IFS=:; for x in $data; do printf "[%s]" "$x"; done` print?'
		},
		['[a][b]', '[a:b]', '[a][b][a:b]', '[a] [b]'],
		0,
		{
			fr: 'La liste du `for` est découpée une seule fois, avec le `IFS` du moment : le changer dans le corps ne redistribue plus rien.',
			en: 'The `for` list is split once, with the `IFS` in force at that moment: changing it inside the body redistributes nothing.'
		},
		{ mono: true }
	)
];
