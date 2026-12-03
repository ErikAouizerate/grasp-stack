import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Fusionner les deux flux', en: 'Merge both streams' },
		signature: 'merge() {',
		prompt: {
			fr: 'Envoie stdout et stderr de la commande reçue sur stdout.',
			en: "Send the command's stdout and stderr to stdout."
		},
		examples: [
			["merge sh -c 'echo out; echo err >&2'", 'out\nerr'],
			["merge sh -c 'echo only >&2'", 'only']
		],
		solution: '"$@" 2>&1',
		hints: [
			{
				fr: 'La sortie d’erreur doit finir sur la sortie standard, quoi que la commande écrive.',
				en: 'The error output must end up on standard output, whatever the command writes.'
			},
			{
				fr: '`2>&1` en fin de ligne, après l’appel à `"$@"`.',
				en: '`2>&1` at the end of the line, after the `"$@"` call.'
			}
		],
		why: {
			fr: '`2>&1` duplique le descripteur 1 vers 2 ; `2>1` écrit dans un fichier nommé `1`.',
			en: '`2>&1` duplicates descriptor 1 onto 2; `2>1` writes into a file named `1`.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Compter les octets', en: 'Count the bytes' },
		signature: 'count_bytes() {',
		prompt: { fr: 'Compte les octets reçus sur stdin.', en: 'Count the bytes received on stdin.' },
		examples: [
			['printf "abc\\n" | count_bytes', '4'],
			['printf "" | count_bytes', '0']
		],
		solution: 'wc -c',
		hints: [
			{
				fr: 'Ce sont les octets qui comptent, pas les lignes : le saut de ligne final pèse aussi.',
				en: 'Bytes are what count here, not lines: the final newline weighs too.'
			},
			{
				fr: '`wc` avec son option d’octets, `-c` plutôt que `-l`.',
				en: '`wc` with its byte option, `-c` rather than `-l`.'
			}
		],
		why: {
			fr: '`-c` compte les octets, `-l` les lignes : `abc` et son saut de ligne font quatre octets pour une ligne.',
			en: '`-c` counts bytes, `-l` lines: `abc` plus its newline make four bytes for a single line.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: "Compter les mots d'une chaîne", en: 'Count the words of a string' },
		signature: 'count_words() {',
		prompt: {
			fr: 'Compte les mots de la chaîne passée en argument, sans `echo |`.',
			en: 'Count the words of the argument string, without `echo |`.'
		},
		examples: [
			['count_words "a b c"', '3'],
			['count_words ""', '0']
		],
		solution: 'wc -w <<< "$1"',
		hints: [
			{
				fr: 'La chaîne vient d’un argument, sans `echo` ni tube : elle arrive directement sur stdin.',
				en: 'The string comes from an argument, no `echo` and no pipe: it lands straight on stdin.'
			},
			{
				fr: 'Un here-string `<<<` qui branche la chaîne, puis `wc -w`.',
				en: 'A `<<<` here-string feeding the string in, then `wc -w`.'
			}
		],
		why: {
			fr: '`<<<` branche la chaîne sur stdin avec un saut de ligne final, que `-w` ignore ; `-c` compterait ce saut.',
			en: '`<<<` feeds the string on stdin with a trailing newline, which `-w` ignores; `-c` would count that newline.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: "Compter la sortie d'une commande", en: "Count a command's output" },
		signature: 'count_output() {',
		prompt: {
			fr: 'Compte les lignes écrites par la commande passée en arguments, puis jette le fichier temporaire.',
			en: 'Count the lines the command in the arguments writes, then drop the temporary file.'
		},
		examples: [
			['count_output printf "a\\nb\\nc\\n"', '3'],
			['count_output true', '0']
		],
		solution: 'local f\nf=$(mktemp)\n"$@" > "$f"\nwc -l < "$f"\nrm -f "$f"',
		hints: [
			{
				fr: 'La commande écrit dans un fichier unique, relu ensuite, et le fichier disparaît à la fin.',
				en: 'The command writes into a unique file, read back afterwards, and the file is dropped at the end.'
			},
			{
				fr: '`mktemp` capturé par `$( )`, avec `wc -l <` puis `rm -f`.',
				en: '`mktemp` captured with `$( )`, then `wc -l <` and `rm -f`.'
			}
		],
		why: {
			fr: '`$(mktemp)` donne un nom unique ; `f=mktemp` lancerait la commande, et `> f` écrirait dans un fichier nommé `f`.',
			en: '`$(mktemp)` gives a unique name; `f=mktemp` would run the command, and `> f` would write into a file named `f`.'
		}
	})
];
