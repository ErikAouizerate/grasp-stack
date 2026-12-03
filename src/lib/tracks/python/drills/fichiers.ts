import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Lire un fichier ligne par ligne', en: 'Read a file line by line' },
		signature: 'def read_lines(path):',
		prompt: {
			fr: 'Renvoie la liste des lignes sans leur saut de ligne.',
			en: 'Return the list of lines without their trailing newline.'
		},
		examples: [
			['read_lines("a.txt")', "['un', 'deux']"],
			['read_lines("vide.txt")', '[]']
		],
		solution:
			'with open(path, encoding="utf-8") as f:\n    return [line.rstrip("\\n") for line in f]',
		hints: [
			{
				fr: 'Chaque ligne arrive avec son saut de ligne : il faut le couper sans abîmer le reste du texte.',
				en: 'Every line arrives with its newline: cut it off without damaging the rest of the text.'
			},
			{
				fr: '`open` dans un `with`, puis une compréhension qui itère sur le fichier avec `rstrip`.',
				en: '`open` inside a `with`, then a comprehension iterating over the file with `rstrip`.'
			}
		],
		why: {
			fr: '`with` referme le fichier ; itérer dessus évite de tout charger en mémoire.',
			en: '`with` closes the file; iterating over it avoids loading everything into memory.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Écrire un CSV', en: 'Write a CSV' },
		signature: 'def write_rows(path, rows):',
		prompt: {
			fr: 'Écrit les lignes dans un CSV, sans lignes vides sous Windows.',
			en: 'Write the rows to a CSV, with no blank lines on Windows.'
		},
		examples: [
			['write_rows("out.csv", [["a", 1]])', 'fichier écrit'],
			['write_rows("out.csv", [])', 'fichier vide']
		],
		solution:
			'with open(path, "w", newline="", encoding="utf-8") as f:\n    csv.writer(f).writerows(rows)',
		hints: [
			{
				fr: "Une ligne vide s'intercale entre les lignes si l'ouverture laisse le système traduire les fins de ligne.",
				en: 'A blank line slips between rows unless the open call stops the system translating line endings.'
			},
			{
				fr: '`newline=""` dans `open`, puis `csv.writer(...).writerows(rows)` pour tout écrire en un appel.',
				en: '`newline=""` in `open`, then `csv.writer(...).writerows(rows)` to write it all in one call.'
			}
		],
		why: {
			fr: '`newline=""` laisse `csv` gérer les fins de ligne ; `writerows` écrit tout d\'un coup.',
			en: '`newline=""` lets `csv` handle line endings; `writerows` writes everything in one go.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Lire du JSON', en: 'Read JSON' },
		signature: 'def load_json(path):',
		prompt: {
			fr: 'Renvoie le contenu désérialisé du fichier.',
			en: 'Return the deserialized contents of the file.'
		},
		examples: [
			['load_json("data.json")', "{'a': 1}"],
			['load_json("vide.json")', '{}']
		],
		solution: 'with open(path, encoding="utf-8") as f:\n    return json.load(f)',
		hints: [
			{
				fr: 'Le fichier est un flux, pas une chaîne : tu lis dedans au lieu de parser un texte déjà extrait.',
				en: 'The file is a stream, not a string: you read from it instead of parsing text pulled out first.'
			},
			{
				fr: "`json.load` prend directement l'objet fichier, sans `.read()` intermédiaire.",
				en: '`json.load` takes the file object directly, with no `.read()` in between.'
			}
		],
		why: {
			fr: '`json.load` lit un FLUX, `json.loads` lit une CHAÎNE.',
			en: '`json.load` reads a STREAM, `json.loads` reads a STRING.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Écrire du JSON lisible', en: 'Write readable JSON' },
		signature: 'def to_json(obj):',
		prompt: {
			fr: 'Renvoie une chaîne JSON indentée, en gardant les accents.',
			en: 'Return an indented JSON string, keeping the accented characters.'
		},
		examples: [
			['to_json({"a": 1})', '\'{\\n  "a": 1\\n}\''],
			['to_json({})', "'{}'"]
		],
		solution: 'return json.dumps(obj, indent=2, ensure_ascii=False)',
		hints: [
			{
				fr: 'La sortie est une chaîne que tu renvoies, pas un fichier écrit ; les caractères accentués doivent survivre.',
				en: 'The output is a string you return, not a file written out; accented characters must survive.'
			},
			{
				fr: "`json.dumps` renvoie la chaîne ; son option d'échappement ASCII doit passer à `False`.",
				en: '`json.dumps` returns the string; its ASCII-escaping option must be set to `False`.'
			}
		],
		why: {
			fr: '`ensure_ascii=False` garde les caractères accentués ; `dumps` renvoie une chaîne, `dump` écrit un fichier.',
			en: '`ensure_ascii=False` keeps accented characters; `dumps` returns a string, `dump` writes to a file.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Lister des fichiers', en: 'List files' },
		signature: 'def csv_files(folder):',
		prompt: {
			fr: 'Renvoie les chemins des CSV du dossier, triés.',
			en: 'Return the paths of the CSVs in the folder, sorted.'
		},
		examples: [
			['csv_files("data")', "[PosixPath('data/a.csv')]"],
			['csv_files("vide")', '[]']
		],
		solution: 'return sorted(Path(folder).glob("*.csv"))',
		hints: [
			{
				fr: "Le motif filtre, il ne liste pas : seuls les `.csv` sortent, et l'ordre doit rester stable entre deux appels.",
				en: 'The pattern filters, it does not list: only `.csv` files come out, in a stable order.'
			},
			{
				fr: '`Path(...).glob("*.csv")` pour le motif, `sorted` pour rendre le résultat déterministe.',
				en: '`Path(...).glob("*.csv")` for the pattern, `sorted` to make the result deterministic.'
			}
		],
		why: {
			fr: '`Path.glob` renvoie un itérateur de `Path` ; `sorted` le rend déterministe.',
			en: '`Path.glob` returns an iterator of `Path`; `sorted` makes it deterministic.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Écart entre deux dates ISO', en: 'Gap between two ISO dates' },
		signature: 'def days_between(start, end):',
		prompt: {
			fr: 'Renvoie le nombre de jours entre deux dates au format AAAA-MM-JJ.',
			en: 'Return the number of days between two dates in YYYY-MM-DD format.'
		},
		examples: [
			['days_between("2024-07-01", "2024-07-10")', '9'],
			['days_between("2024-01-01", "2024-01-01")', '0']
		],
		solution: 'return (date.fromisoformat(end) - date.fromisoformat(start)).days',
		hints: [
			{
				fr: "Soustraire deux dates donne une durée : c'est le nombre de jours entiers qu'on veut, pas des secondes.",
				en: 'Subtracting two dates gives a duration: what you want is the whole days, not seconds.'
			},
			{
				fr: '`date.fromisoformat` lit le format ISO, et la différence porte un attribut `days`.',
				en: '`date.fromisoformat` reads the ISO format, and the difference carries a `days` attribute.'
			}
		],
		why: {
			fr: '`date.fromisoformat` évite `strptime` pour le format ISO ; la différence donne un `timedelta`.',
			en: '`date.fromisoformat` avoids `strptime` for the ISO format; the difference gives a `timedelta`.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Analyser un format de date français', en: 'Parse a French date format' },
		signature: 'def parse_dates(lines):',
		prompt: {
			fr: 'Convertit des dates "JJ/MM/AAAA" en objets date.',
			en: 'Convert "DD/MM/YYYY" dates into date objects.'
		},
		examples: [
			['parse_dates(["01/07/2024"])', '[datetime.date(2024, 7, 1)]'],
			['parse_dates([])', '[]']
		],
		solution: 'return [datetime.strptime(s, "%d/%m/%Y").date() for s in lines]',
		hints: [
			{
				fr: "Le format français ne se devine pas : le motif jour/mois/année doit être donné à l'analyseur, dans l'ordre.",
				en: 'The French format is not guessed: the day/month/year pattern goes to the parser, in that order.'
			},
			{
				fr: '`datetime.strptime` avec `"%d/%m/%Y"`, puis `.date()` pour ne garder que le jour.',
				en: '`datetime.strptime` with `"%d/%m/%Y"`, then `.date()` to keep only the day.'
			}
		],
		why: {
			fr: '`strptime` renvoie un datetime ; `.date()` ne garde que la date.',
			en: '`strptime` returns a datetime; `.date()` keeps only the date.'
		}
	})
];
