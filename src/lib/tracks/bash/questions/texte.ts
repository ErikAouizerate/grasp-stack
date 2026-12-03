import { q } from './helpers.ts';

export const questions = [
	q(
		'facile',
		{ fr: 'Que vaut `printf "a:b:c\\n" | cut -d: -f2` ?', en: 'What is `printf "a:b:c\\n" | cut -d: -f2`?' },
		['b', 'c', 'a', 'b:c'],
		0,
		{ fr: 'Les champs se comptent à partir de 1 : `-f2` est le deuxième, et `-f2-` emporterait tout le reste.', en: 'Fields are counted from 1: `-f2` is the second one, and `-f2-` would carry the rest along.' },
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que vaut `printf "aa\\n" | sed "s/a/b/"` ?', en: 'What is `printf "aa\\n" | sed "s/a/b/"`?' },
		['ba', 'bb', 'aa', 'ab'],
		0,
		{ fr: 'Sans `g`, `sed` ne remplace que la première occurrence de chaque ligne ; c\'est `s/a/b/g` qui donne `bb`.', en: 'Without `g`, `sed` replaces only the first occurrence on each line; `s/a/b/g` is what gives `bb`.' },
		{ mono: true }
	),
	q(
		'facile',
		{ fr: 'Que fait `printf "a   b\\n" | tr -s " "` ?', en: 'What does `printf "a   b\\n" | tr -s " "` do?' },
		[
			{ fr: 'Il réduit la suite d\'espaces à un seul : `a b`', en: 'It squeezes the run of spaces into one: `a b`' },
			{ fr: 'Il supprime tous les espaces : `ab`', en: 'It deletes every space: `ab`' },
			{ fr: 'Il ne touche à rien : `a   b`', en: 'It changes nothing: `a   b`' },
			{ fr: 'Il remplace chaque espace par une tabulation', en: 'It turns each space into a tab' }
		],
		0,
		{ fr: '`-s` écrase les répétitions en une, `-d` supprime : deux options voisines, deux résultats différents.', en: '`-s` squeezes repeats into one, `-d` deletes: two neighbouring options, two different results.' }
	),
	q(
		'facile',
		{ fr: '`printf "9\\n10\\n" | sort` : dans quel ordre les deux lignes sortent-elles ?', en: '`printf "9\\n10\\n" | sort`: in which order do the two lines come out?' },
		[
			{ fr: '10 puis 9', en: '10 then 9' },
			{ fr: '9 puis 10', en: '9 then 10' },
			{ fr: '10 seulement, `sort` déduplique', en: '10 only, `sort` dedupes' },
			{ fr: 'Rien : `sort` attend un nom de fichier', en: 'Nothing: `sort` expects a file name' }
		],
		0,
		{ fr: '`sort` compare du texte caractère par caractère : `1` passe avant `9`, donc `10` avant `9` — `-n` est ce qui change ça.', en: '`sort` compares text character by character: `1` comes before `9`, so `10` before `9` — `-n` is what changes that.' }
	),
	q(
		'facile',
		{ fr: 'Que vaut `printf "a a\\n" | grep -c a` ?', en: 'What is `printf "a a\\n" | grep -c a`?' },
		['1', '2', '0', 'a a'],
		0,
		{ fr: '`-c` compte les lignes qui correspondent, pas les occurrences ; pour les occurrences il faut `grep -o a | wc -l`.', en: '`-c` counts matching lines, not occurrences; occurrences need `grep -o a | wc -l`.' },
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Que fait `printf "ab\\ncd\\nef\\n" | sed -n "2p"` ?', en: 'What does `printf "ab\\ncd\\nef\\n" | sed -n "2p"` do?' },
		[
			{ fr: 'Il affiche `cd`, une seule fois', en: 'It prints `cd`, once' },
			{ fr: 'Il affiche les trois lignes, avec `cd` en double', en: 'It prints all three lines, with `cd` twice' },
			{ fr: 'Il affiche `ab` puis `cd`', en: 'It prints `ab` then `cd`' },
			{ fr: 'Il n\'affiche rien : `-n` coupe toute sortie', en: 'It prints nothing: `-n` cuts all output' }
		],
		0,
		{ fr: '`-n` supprime l\'impression automatique ; sans lui `2p` aurait imprimé chaque ligne et `cd` deux fois.', en: '`-n` removes the automatic print; without it `2p` would print every line and `cd` twice.' }
	),
	q(
		'moyen',
		{ fr: 'Sur des lignes `a:10` et `b:9`, quelle commande trie sur le 2e champ comme un nombre ?', en: 'On lines `a:10` and `b:9`, which command sorts on the 2nd field as a number?' },
		['sort -t: -k2 -n', 'sort -k2 -n', 'sort -t: -k2', 'sort -t: -n'],
		0,
		{ fr: 'Sans `-t:`, le champ 2 n\'existe pas aux yeux de `sort`, et sans `-n` il compare `10` et `9` comme du texte.', en: 'Without `-t:` field 2 does not exist for `sort`, and without `-n` it compares `10` and `9` as text.' },
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: 'Quelle ligne compte les occurrences de `a` plutôt que les lignes ?', en: 'Which line counts the occurrences of `a` instead of the lines?' },
		['grep -o a | wc -l', 'grep -c a', 'grep a | wc -l', 'grep -o a | wc -c'],
		0,
		{ fr: '`-o` met chaque occurrence sur sa propre ligne, que `wc -l` compte ; `-c` et `wc -l` sur la sortie brute comptent des lignes.', en: '`-o` puts each occurrence on its own line, which `wc -l` counts; `-c` and `wc -l` on the raw output count lines.' },
		{ mono: true }
	),
	q(
		'moyen',
		{ fr: '`printf "a\\nb\\na\\n" | uniq -c` : quelle sortie ?', en: '`printf "a\\nb\\na\\n" | uniq -c`: which output?' },
		[
			{ fr: 'Trois lignes : `1 a`, `1 b`, `1 a`', en: 'Three lines: `1 a`, `1 b`, `1 a`' },
			{ fr: 'Deux lignes : `2 a` puis `1 b`', en: 'Two lines: `2 a` then `1 b`' },
			{ fr: 'Deux lignes : `1 a` puis `1 b`', en: 'Two lines: `1 a` then `1 b`' },
			{ fr: 'Une ligne : `2 a`', en: 'One line: `2 a`' }
		],
		0,
		{ fr: '`uniq` ne compare que des voisines : sans `sort` en amont, les deux `a` ne se rencontrent jamais.', en: '`uniq` only compares neighbours: without an upstream `sort`, the two `a` never meet.' }
	),
	q(
		'moyen',
		{ fr: 'Que fait `printf "a:b\\nsans\\n" | awk -F: \'{print $2}\'` ?', en: 'What does `printf "a:b\\nsans\\n" | awk -F: \'{print $2}\'` do?' },
		[
			{ fr: 'Il affiche `b`, puis une ligne vide', en: 'It prints `b`, then an empty line' },
			{ fr: 'Il affiche `b`, puis `sans`', en: 'It prints `b`, then `sans`' },
			{ fr: 'Il affiche `b` seulement : la 2e ligne est ignorée', en: 'It prints `b` only: the 2nd line is skipped' },
			{ fr: 'Il affiche `b`, puis une erreur', en: 'It prints `b`, then an error' }
		],
		0,
		{ fr: 'Sans séparateur, toute la ligne est `$1` et `$2` est vide : `print $2` sort une ligne vide, pas le texte entier.', en: 'With no separator present, the whole line is `$1` and `$2` is empty: `print $2` emits an empty line, not the whole text.' }
	),
	q(
		'difficile',
		{ fr: 'Que sort `printf "" | awk \'{s+=$1} END {print s}\'` ?', en: 'What does `printf "" | awk \'{s+=$1} END {print s}\'` print?' },
		[
			{ fr: 'Une ligne vide', en: 'An empty line' },
			{ fr: '`0`', en: '`0`' },
			{ fr: 'Rien du tout', en: 'Nothing at all' },
			{ fr: 'Une erreur : `s` n\'est jamais défini', en: 'An error: `s` is never set' }
		],
		0,
		{ fr: '`END` tourne même sans ligne lue, et `s` n\'a jamais servi : sa valeur est vide, alors que `s+0` afficherait `0`.', en: '`END` runs even with no line read, and `s` was never used: its value is empty, whereas `s+0` would print `0`.' }
	),
	q(
		'difficile',
		{ fr: 'Quelle ligne échange `ab` en `ba` ?', en: 'Which line swaps `ab` into `ba`?' },
		["sed -E 's/(a)(b)/\\2\\1/'", "sed 's/(a)(b)/\\2\\1/'", "sed -E 's/(a)(b)/\\1\\2/'", "sed -E 's/(a)(b)/$2$1/'"],
		0,
		{ fr: 'Sans `-E`, `(` et `)` sont littéraux et le motif ne correspond à rien ; `-E` active les groupes que `\\1` et `\\2` remplacent.', en: 'Without `-E`, `(` and `)` are literals and the pattern matches nothing; `-E` turns on the groups that `\\1` and `\\2` substitute.' },
		{ mono: true }
	)
];
