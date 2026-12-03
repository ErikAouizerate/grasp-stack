import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Nom de base sans extension', en: 'Base name without the extension' },
		'stem() {',
		{ fr: 'Affiche le nom de base du chemin reçu, privé de son suffixe `.txt`.', en: 'Print the base name of the given path, stripped of its `.txt` suffix.' },
		[
			['stem /a/b/c.txt', 'c'],
			['stem /a/b/c', 'c']
		],
		['basename', '"$1"', '.txt'],
		['dirname "$1" .txt', '"${1%.txt}"', '.TXT'],
		{ fr: 'Le 2e argument est le suffixe à retirer, et il est sensible à la casse : `.TXT` ne tombe pas.', en: 'The 2nd argument is the suffix to strip, and it is case-sensitive: `.TXT` does not come off.' },
		'basename "$1" .txt'
	),
	d(
		'facile',
		{ fr: 'Compter les fichiers d\'un dossier', en: 'Count the files in a directory' },
		'count_files() {',
		{ fr: 'Compte les fichiers du dossier reçu, sans descendre dans ses sous-dossiers.', en: 'Count the files of the given directory, without descending into its subdirectories.' },
		[
			['d=$(mktemp -d); printf x > "$d/a"; mkdir "$d/sub"; count_files "$d"; rm -rf "$d"', '1'],
			['d=$(mktemp -d); count_files "$d"; rm -rf "$d"', '0']
		],
		['find', '"$1"', '-maxdepth', '1', '-type', 'f', '|', 'wc', '-l'],
		['-type d', 'wc -c', '-maxdepth 2'],
		{ fr: '`-type f` écarte les dossiers et `-maxdepth 1` écarte les sous-dossiers ; `-type d` aurait compté `sub`.', en: '`-type f` drops the directories and `-maxdepth 1` drops the subdirectories; `-type d` would have counted `sub`.' },
		'find "$1" -maxdepth 1 -type f | wc -l'
	),
	d(
		'moyen',
		{ fr: 'Taille d\'un fichier en octets', en: 'File size in bytes' },
		'size() {',
		{ fr: 'Affiche la taille en octets du fichier reçu, sans unité ni autre champ.', en: 'Print the size in bytes of the given file, with no unit and no other field.' },
		[
			['d=$(mktemp -d); printf abc > "$d/x"; size "$d/x"; rm -rf "$d"', '3'],
			['d=$(mktemp -d); : > "$d/x"; size "$d/x"; rm -rf "$d"', '0']
		],
		['stat', '-c', "'%s'", '"$1"'],
		['-f', "'%n'", 'du -sh "$1"'],
		{ fr: '`-c` choisit le format : `%s` est la taille en octets, `%n` le nom, et `-f` décrit le système de fichiers au lieu du fichier.', en: '`-c` picks the format: `%s` is the size in bytes, `%n` the name, and `-f` describes the filesystem instead of the file.' },
		'stat -c \'%s\' "$1"'
	),
	d(
		'difficile',
		{ fr: 'Supprimer les fichiers temporaires', en: 'Delete the temporary files' },
		'purge() {',
		{ fr: 'Supprime tous les fichiers `.tmp` du dossier reçu, y compris dans ses sous-dossiers.', en: 'Delete every `.tmp` file under the given directory, subdirectories included.' },
		[
			['d=$(mktemp -d); printf x > "$d/a.tmp"; mkdir "$d/sub"; printf x > "$d/sub/b.tmp"; purge "$d"; find "$d" -type f | wc -l; rm -rf "$d"', '0'],
			['d=$(mktemp -d); purge "$d"; echo ok; rm -rf "$d"', 'ok']
		],
		['find', '"$1"', '-type', 'f', '-name', "'*.tmp'", '-exec', 'rm', '{}', '\\;'],
		['-type d', ';', '-maxdepth 1'],
		{ fr: 'Le point-virgule s\'échappe pour arriver jusqu\'à `find` : sans `\\;` la ligne se termine avant, et `-maxdepth 1` laisserait les sous-dossiers de côté.', en: 'The semicolon is escaped so it reaches `find`: without `\\;` the line ends before, and `-maxdepth 1` would leave the subdirectories out.' },
		"find \"$1\" -type f -name '*.tmp' -exec rm {} \\;"
	)
];
