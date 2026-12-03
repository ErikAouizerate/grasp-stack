import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Compter les mots', en: 'Counting words' },
		signature: 'def word_count(text):',
		prompt: {
			fr: 'Compte les mots séparés par des blancs.',
			en: 'Count the words separated by whitespace.'
		},
		examples: [
			['word_count("la  pluie et le vent")', '5'],
			['word_count("")', '0']
		],
		solution: 'return len(text.split())',
		hints: [
			{
				fr: 'Deux espaces de suite ou un texte vide ne doivent pas créer de mot fantôme.',
				en: 'Double spaces or an empty text must not create a phantom word.'
			},
			{
				fr: '`len` sur ce que rend `split` appelé sans argument.',
				en: '`len` on what `split` returns when called with no argument.'
			}
		],
		why: {
			fr: '`split()` sans argument jette les blancs multiples et les vides.',
			en: '`split()` with no argument drops repeated whitespace and empty strings.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Normaliser les espaces', en: 'Normalize whitespace' },
		signature: 'def normalize(text):',
		prompt: {
			fr: 'Met en minuscules et réduit toute suite de blancs à un seul espace.',
			en: 'Lowercase the text and collapse every run of whitespace into a single space.'
		},
		examples: [
			['normalize("  La   PLUIE ")', "'la pluie'"],
			['normalize("")', "''"]
		],
		solution: "return ' '.join(text.lower().split())",
		hints: [
			{
				fr: 'Un texte vide doit ressortir vide, et deux espaces ne doivent pas en laisser un de trop.',
				en: 'An empty text must come out empty, and two spaces must not leave one behind.'
			},
			{
				fr: '`split` puis `join` avec un espace, et `lower` pour la casse.',
				en: '`split` then `join` with a space, and `lower` for the case.'
			}
		],
		why: {
			fr: '`split()` puis `join` normalise tous les blancs ET les bords en une passe.',
			en: '`split()` then `join` normalizes all the whitespace AND the edges in one pass.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Initiales', en: 'Initials' },
		signature: 'def initials(name):',
		prompt: {
			fr: 'Renvoie les initiales collées, en majuscules.',
			en: 'Return the initials joined together, in uppercase.'
		},
		examples: [
			['initials("paris montsouris")', "'PM'"],
			['initials("brest")', "'B'"]
		],
		solution: "return ''.join(w[0] for w in name.upper().split())",
		hints: [
			{
				fr: 'Un seul mot rend une seule lettre : aucun séparateur ne doit se glisser entre les initiales.',
				en: 'One word gives one letter: no separator must slip between the initials.'
			},
			{
				fr: 'Une chaîne vide en séparateur de `join`, et `split` pour la liste des mots.',
				en: 'An empty string as `join` separator, and `split` for the word list.'
			}
		],
		why: {
			fr: 'Une compréhension de générateur passée à `join` évite une liste intermédiaire.',
			en: 'A generator comprehension passed to `join` avoids an intermediate list.'
		}
	}),
	d({
		level: 'moyen',
		title: 'Palindrome',
		signature: 'def is_palindrome(s):',
		prompt: {
			fr: 'Ignore la casse et les espaces, puis teste si la chaîne se lit pareil dans les deux sens.',
			en: 'Ignore case and spaces, then check whether the string reads the same in both directions.'
		},
		examples: [
			['is_palindrome("Elu par cette crapule")', 'True'],
			['is_palindrome("Paris")', 'False']
		],
		solution: 's = s.lower().replace(" ", "")\nreturn s == s[::-1]',
		hints: [
			{
				fr: 'La casse et les espaces ne comptent pas : compare une version nettoyée, pas la chaîne reçue.',
				en: 'Case and spaces do not count: compare a cleaned copy, not the string you received.'
			},
			{
				fr: "`lower` et `replace` pour nettoyer, puis un slice au pas négatif pour l'inverse.",
				en: '`lower` and `replace` to clean, then a slice with a negative step for the reverse.'
			}
		],
		why: {
			fr: "Une chaîne est immuable : on crée une version nettoyée, puis `[::-1]` renvoie l'inverse.",
			en: 'A string is immutable: build a cleaned copy, then `[::-1]` returns the reverse.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Tronquer proprement', en: 'Truncate cleanly' },
		signature: 'def truncate(s, n):',
		prompt: {
			fr: 'Renvoie s si sa longueur est au plus n, sinon les n premiers caractères suivis de "...".',
			en: 'Return s if its length is at most n, otherwise the first n characters followed by "...".'
		},
		examples: [
			['truncate("abcdef", 3)', "'abc...'"],
			['truncate("ab", 3)', "'ab'"]
		],
		solution: 'return s if len(s) <= n else s[:n] + "..."',
		hints: [
			{
				fr: 'Deux issues : la chaîne courte ressort telle quelle, la longue perd sa fin.',
				en: 'Two outcomes: the short string comes out as it is, the long one loses its tail.'
			},
			{
				fr: 'Une expression conditionnelle, `len` pour la mesure et un slice pour les premiers caractères.',
				en: 'A conditional expression, `len` for the measure and a slice for the first characters.'
			}
		],
		why: {
			fr: 'Trois points comptent dans la longueur : `s[:n] + "..."` en produit n+3, à ajuster selon l\'énoncé.',
			en: 'The three dots count in the length: `s[:n] + "..."` yields n+3, so adjust to the spec.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Découper clé=valeur', en: 'Split key=value' },
		signature: 'def split_kv(line):',
		prompt: {
			fr: 'Découpe sur le premier "=" et nettoie les espaces de la valeur.',
			en: 'Split on the first "=" and strip the whitespace from the value.'
		},
		examples: [
			['split_kv("t= 31.4")', "('t', '31.4')"],
			['split_kv("a=b=c")', "('a', 'b=c')"]
		],
		solution: 'key, value = line.split("=", 1)\nreturn key, value.strip()',
		hints: [
			{
				fr: "La valeur peut contenir d'autres `=`, et les espaces autour d'elle ne doivent pas rester.",
				en: 'The value may hold other `=` signs, and the spaces around it must not stay.'
			},
			{
				fr: '`split` avec une limite de coupures, puis `strip` sur la valeur.',
				en: '`split` with a cut limit, then `strip` on the value.'
			}
		],
		why: {
			fr: "`maxsplit=1` ne coupe qu'une fois : le reste de la valeur peut contenir des `=`.",
			en: '`maxsplit=1` cuts only once: the rest of the value may contain `=`.'
		}
	})
];
