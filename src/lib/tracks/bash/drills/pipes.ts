import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Fusionner les deux flux', en: 'Merge both streams' },
		'merge() {',
		{ fr: 'Envoie stdout et stderr de la commande reçue sur stdout.', en: 'Send the command\'s stdout and stderr to stdout.' },
		[
			["merge sh -c 'echo out; echo err >&2'", 'out\nerr'],
			["merge sh -c 'echo only >&2'", 'only']
		],
		['"$@"', '2>&1'],
		['2>1', '1>&2', '2>&2'],
		{ fr: '`2>&1` duplique le descripteur 1 vers 2 ; `2>1` écrit dans un fichier nommé `1`.', en: '`2>&1` duplicates descriptor 1 onto 2; `2>1` writes into a file named `1`.' },
		'"$@" 2>&1'
	),
	d(
		'facile',
		{ fr: 'Compter les octets', en: 'Count the bytes' },
		'count_bytes() {',
		{ fr: 'Compte les octets reçus sur stdin.', en: 'Count the bytes received on stdin.' },
		[
			['printf "abc\\n" | count_bytes', '4'],
			['printf "" | count_bytes', '0']
		],
		['wc', '-c'],
		['-l', '-w', '-m'],
		{ fr: '`-c` compte les octets, `-l` les lignes : `abc` et son saut de ligne font quatre octets pour une ligne.', en: '`-c` counts bytes, `-l` lines: `abc` plus its newline make four bytes for a single line.' },
		'wc -c'
	),
	d(
		'moyen',
		{ fr: 'Compter les mots d\'une chaîne', en: 'Count the words of a string' },
		'count_words() {',
		{ fr: 'Compte les mots de la chaîne passée en argument, sans `echo |`.', en: 'Count the words of the argument string, without `echo |`.' },
		[
			['count_words "a b c"', '3'],
			['count_words ""', '0']
		],
		['wc', '-w', '<<<', '"$1"'],
		['-c', '-l', '< "$1"'],
		{ fr: '`<<<` branche la chaîne sur stdin avec un saut de ligne final, que `-w` ignore ; `-c` compterait ce saut.', en: '`<<<` feeds the string on stdin with a trailing newline, which `-w` ignores; `-c` would count that newline.' },
		'wc -w <<< "$1"'
	),
	d(
		'difficile',
		{ fr: 'Compter la sortie d\'une commande', en: 'Count a command\'s output' },
		'count_output() {',
		{ fr: 'Compte les lignes écrites par la commande passée en arguments, puis jette le fichier temporaire.', en: 'Count the lines the command in the arguments writes, then drop the temporary file.' },
		[
			['count_output printf "a\\nb\\nc\\n"', '3'],
			['count_output true', '0']
		],
		['local', 'f', '\n', 'f=$(mktemp)', '\n', '"$@"', '>', '"$f"', '\n', 'wc', '-l', '<', '"$f"', '\n', 'rm', '-f', '"$f"'],
		['f=mktemp', 'wc -l < f', '"$@" > f'],
		{ fr: '`$(mktemp)` donne un nom unique ; `f=mktemp` lancerait la commande, et `> f` écrirait dans un fichier nommé `f`.', en: '`$(mktemp)` gives a unique name; `f=mktemp` would run the command, and `> f` would write into a file named `f`.' },
		'local f\nf=$(mktemp)\n"$@" > "$f"\nwc -l < "$f"\nrm -f "$f"'
	)
];
