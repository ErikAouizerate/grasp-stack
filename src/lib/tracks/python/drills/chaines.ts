import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Compter les mots', en: 'Counting words' },
		'def word_count(text):',
		{ fr: 'Compte les mots séparés par des blancs.', en: 'Count the words separated by whitespace.' },
		[
			['word_count("la  pluie et le vent")', '5'],
			['word_count("")', '0']
		],
		['return', 'len(', 'text', '.split', '()', ')'],
		['len(text)', 'text.count(" ")', 'len(text.split(" "))'],
		{ fr: '`split()` sans argument jette les blancs multiples et les vides.', en: '`split()` with no argument drops repeated whitespace and empty strings.' },
		'return len(text.split())'
	),
	d(
		'moyen',
		{ fr: 'Normaliser les espaces', en: 'Normalize whitespace' },
		'def normalize(text):',
		{ fr: 'Met en minuscules et réduit toute suite de blancs à un seul espace.', en: 'Lowercase the text and collapse every run of whitespace into a single space.' },
		[
			['normalize("  La   PLUIE ")', "'la pluie'"],
			['normalize("")', "''"]
		],
		['return', "' '", '.join', '(', 'text', '.lower', '()', '.split', '()', ')'],
		['text.strip().lower()', "' '.join(text.split())", 'text.replace(" ", "")'],
		{ fr: '`split()` puis `join` normalise tous les blancs ET les bords en une passe.', en: '`split()` then `join` normalizes all the whitespace AND the edges in one pass.' },
		"return ' '.join(text.lower().split())"
	),
	d(
		'moyen',
		{ fr: 'Initiales', en: 'Initials' },
		'def initials(name):',
		{ fr: 'Renvoie les initiales collées, en majuscules.', en: 'Return the initials joined together, in uppercase.' },
		[
			['initials("paris montsouris")', "'PM'"],
			['initials("brest")', "'B'"]
		],
		['return', "''", '.join', '(', 'w[0]', 'for w in name.upper().split()', ')'],
		['w for w in name.split()', 'name[0]', "''.join(name.split())"],
		{ fr: 'Une compréhension de générateur passée à `join` évite une liste intermédiaire.', en: 'A generator comprehension passed to `join` avoids an intermediate list.' },
		"return ''.join(w[0] for w in name.upper().split())"
	),
	d(
		'moyen',
		'Palindrome',
		'def is_palindrome(s):',
		{ fr: 'Ignore la casse et les espaces, puis teste si la chaîne se lit pareil dans les deux sens.', en: 'Ignore case and spaces, then check whether the string reads the same in both directions.' },
		[
			['is_palindrome("Elu par cette crapule")', 'True'],
			['is_palindrome("Paris")', 'False']
		],
		['s', '=', 's', '.lower', '()', '.replace(', '" ",', '""', ')', '\n', 'return', 's == s[::-1]'],
		['s.reverse()', 's == reversed(s)', 'len(s) // 2'],
		{ fr: 'Une chaîne est immuable : on crée une version nettoyée, puis `[::-1]` renvoie l\'inverse.', en: 'A string is immutable: build a cleaned copy, then `[::-1]` returns the reverse.' },
		's = s.lower().replace(" ", "")\nreturn s == s[::-1]'
	),
	d(
		'facile',
		{ fr: 'Tronquer proprement', en: 'Truncate cleanly' },
		'def truncate(s, n):',
		{ fr: 'Renvoie s si sa longueur est au plus n, sinon les n premiers caractères suivis de "...".', en: 'Return s if its length is at most n, otherwise the first n characters followed by "...".' },
		[
			['truncate("abcdef", 3)', "'abc...'"],
			['truncate("ab", 3)', "'ab'"]
		],
		['return', 's', 'if len(s) <= n', 'else', 's[:n]', '+', '"..."'],
		['s[:n] + "..."', 's[:n - 3] + "..."', 's if len(s) > n else s[:n]'],
		{ fr: 'Trois points comptent dans la longueur : `s[:n] + "..."` en produit n+3, à ajuster selon l\'énoncé.', en: 'The three dots count in the length: `s[:n] + "..."` yields n+3, so adjust to the spec.' },
		'return s if len(s) <= n else s[:n] + "..."'
	),
	d(
		'moyen',
		{ fr: 'Découper clé=valeur', en: 'Split key=value' },
		'def split_kv(line):',
		{ fr: 'Découpe sur le premier "=" et nettoie les espaces de la valeur.', en: 'Split on the first "=" and strip the whitespace from the value.' },
		[
			['split_kv("t= 31.4")', "('t', '31.4')"],
			['split_kv("a=b=c")', "('a', 'b=c')"]
		],
		['key, value', '=', 'line', '.split(', '"=",', '1', ')', '\n', 'return', 'key,', 'value', '.strip', '()'],
		['key, value = line.split("=")', 'line.partition("=")', 'line.strip().split("=")'],
		{ fr: '`maxsplit=1` ne coupe qu\'une fois : le reste de la valeur peut contenir des `=`.', en: '`maxsplit=1` cuts only once: the rest of the value may contain `=`.' },
		'key, value = line.split("=", 1)\nreturn key, value.strip()'
	)
];
