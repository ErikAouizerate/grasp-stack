import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Nom de base sans extension', en: 'Base name without the extension' },
		signature: 'stem() {',
		prompt: {
			fr: 'Affiche le nom de base du chemin reçu, privé de son suffixe `.txt`.',
			en: 'Print the base name of the given path, stripped of its `.txt` suffix.'
		},
		examples: [
			['stem /a/b/c.txt', 'c'],
			['stem /a/b/c', 'c']
		],
		solution: 'basename "$1" .txt',
		hints: [
			{
				fr: 'Seul le nom de base reste, et le suffixe ne part que s’il est exactement `.txt`.',
				en: 'Only the base name remains, and the suffix goes only when it is exactly `.txt`.'
			},
			{
				fr: '`basename` prend le suffixe à retirer en second argument.',
				en: '`basename` takes the suffix to strip as its second argument.'
			}
		],
		why: {
			fr: 'Le 2e argument est le suffixe à retirer, et il est sensible à la casse : `.TXT` ne tombe pas.',
			en: 'The 2nd argument is the suffix to strip, and it is case-sensitive: `.TXT` does not come off.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: "Compter les fichiers d'un dossier", en: 'Count the files in a directory' },
		signature: 'count_files() {',
		prompt: {
			fr: 'Compte les fichiers du dossier reçu, sans descendre dans ses sous-dossiers.',
			en: 'Count the files of the given directory, without descending into its subdirectories.'
		},
		examples: [
			['d=$(mktemp -d); printf x > "$d/a"; mkdir "$d/sub"; count_files "$d"; rm -rf "$d"', '1'],
			['d=$(mktemp -d); count_files "$d"; rm -rf "$d"', '0']
		],
		solution: 'find "$1" -maxdepth 1 -type f | wc -l',
		hints: [
			{
				fr: 'Les sous-dossiers ne doivent pas entrer dans le compte, et un dossier vide rend zéro.',
				en: 'Subdirectories must not enter the count, and an empty directory yields zero.'
			},
			{
				fr: '`find` limité par `-maxdepth 1` avec `-type f`, puis `wc -l`.',
				en: '`find` limited by `-maxdepth 1` with `-type f`, then `wc -l`.'
			}
		],
		why: {
			fr: '`-type f` écarte les dossiers et `-maxdepth 1` écarte les sous-dossiers ; `-type d` aurait compté `sub`.',
			en: '`-type f` drops the directories and `-maxdepth 1` drops the subdirectories; `-type d` would have counted `sub`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: "Taille d'un fichier en octets", en: 'File size in bytes' },
		signature: 'size() {',
		prompt: {
			fr: 'Affiche la taille en octets du fichier reçu, sans unité ni autre champ.',
			en: 'Print the size in bytes of the given file, with no unit and no other field.'
		},
		examples: [
			['d=$(mktemp -d); printf abc > "$d/x"; size "$d/x"; rm -rf "$d"', '3'],
			['d=$(mktemp -d); : > "$d/x"; size "$d/x"; rm -rf "$d"', '0']
		],
		solution: 'stat -c \'%s\' "$1"',
		hints: [
			{
				fr: 'Seul le nombre d’octets sort : ni le nom, ni une unité, ni un autre champ.',
				en: 'Only the byte count comes out: no name, no unit, no other field.'
			},
			{
				fr: '`stat` avec l’option `-c` et le format `%s` seul.',
				en: '`stat` with the `-c` option and the `%s` format alone.'
			}
		],
		why: {
			fr: '`-c` choisit le format : `%s` est la taille en octets, `%n` le nom, et `-f` décrit le système de fichiers au lieu du fichier.',
			en: '`-c` picks the format: `%s` is the size in bytes, `%n` the name, and `-f` describes the filesystem instead of the file.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Supprimer les fichiers temporaires', en: 'Delete the temporary files' },
		signature: 'purge() {',
		prompt: {
			fr: 'Supprime tous les fichiers `.tmp` du dossier reçu, y compris dans ses sous-dossiers.',
			en: 'Delete every `.tmp` file under the given directory, subdirectories included.'
		},
		examples: [
			[
				'd=$(mktemp -d); printf x > "$d/a.tmp"; mkdir "$d/sub"; printf x > "$d/sub/b.tmp"; purge "$d"; find "$d" -type f | wc -l; rm -rf "$d"',
				'0'
			],
			['d=$(mktemp -d); purge "$d"; echo ok; rm -rf "$d"', 'ok']
		],
		solution: 'find "$1" -type f -name \'*.tmp\' -exec rm {} \\;',
		hints: [
			{
				fr: 'Les sous-dossiers comptent aussi, et chaque fichier trouvé doit être supprimé par la même commande.',
				en: 'Subdirectories count too, and every file found must be deleted by the same command.'
			},
			{
				fr: "`find` avec `-name '*.tmp'` et `-exec rm {} \\;`.",
				en: "`find` with `-name '*.tmp'` and `-exec rm {} \\;`."
			}
		],
		why: {
			fr: "Le point-virgule s'échappe pour arriver jusqu'à `find` : sans `\\;` la ligne se termine avant, et `-maxdepth 1` laisserait les sous-dossiers de côté.",
			en: 'The semicolon is escaped so it reaches `find`: without `\\;` the line ends before, and `-maxdepth 1` would leave the subdirectories out.'
		}
	})
];
