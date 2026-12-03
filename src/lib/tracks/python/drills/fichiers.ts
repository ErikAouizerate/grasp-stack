import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Lire un fichier ligne par ligne', en: 'Read a file line by line' },
		'def read_lines(path):',
		{ fr: 'Renvoie la liste des lignes sans leur saut de ligne.', en: 'Return the list of lines without their trailing newline.' },
		[
			['read_lines("a.txt")', "['un', 'deux']"],
			['read_lines("vide.txt")', '[]']
		],
		['with open(path, encoding="utf-8") as f', ':', '\n', '    return', '[line.rstrip("\\n")', 'for line in f', ']'],
		['open(path).readlines()', 'f.read().split("\\n")', 'line.strip() for line in f'],
		{ fr: '`with` referme le fichier ; itérer dessus évite de tout charger en mémoire.', en: '`with` closes the file; iterating over it avoids loading everything into memory.' },
		'with open(path, encoding="utf-8") as f:\n    return [line.rstrip("\\n") for line in f]'
	),
	d(
		'moyen',
		{ fr: 'Écrire un CSV', en: 'Write a CSV' },
		'def write_rows(path, rows):',
		{ fr: 'Écrit les lignes dans un CSV, sans lignes vides sous Windows.', en: 'Write the rows to a CSV, with no blank lines on Windows.' },
		[
			['write_rows("out.csv", [["a", 1]])', 'fichier écrit'],
			['write_rows("out.csv", [])', 'fichier vide']
		],
		['with open(path, "w", newline="", encoding="utf-8") as f', ':', '\n', '    csv.writer(f)', '.writerows(', 'rows', ')'],
		['open(path, "w")', 'csv.writer(f).writerow(rows)', 'f.write(rows)'],
		{ fr: '`newline=""` laisse `csv` gérer les fins de ligne ; `writerows` écrit tout d\'un coup.', en: '`newline=""` lets `csv` handle line endings; `writerows` writes everything in one go.' },
		'with open(path, "w", newline="", encoding="utf-8") as f:\n    csv.writer(f).writerows(rows)'
	),
	d(
		'facile',
		{ fr: 'Lire du JSON', en: 'Read JSON' },
		'def load_json(path):',
		{ fr: 'Renvoie le contenu désérialisé du fichier.', en: 'Return the deserialized contents of the file.' },
		[
			['load_json("data.json")', "{'a': 1}"],
			['load_json("vide.json")', '{}']
		],
		['with open(path, encoding="utf-8") as f', ':', '\n', '    return', 'json.load(', 'f', ')'],
		['json.loads(f)', 'json.dumps(f)', 'f.read()'],
		{ fr: '`json.load` lit un FLUX, `json.loads` lit une CHAÎNE.', en: '`json.load` reads a STREAM, `json.loads` reads a STRING.' },
		'with open(path, encoding="utf-8") as f:\n    return json.load(f)'
	),
	d(
		'facile',
		{ fr: 'Écrire du JSON lisible', en: 'Write readable JSON' },
		'def to_json(obj):',
		{ fr: 'Renvoie une chaîne JSON indentée, en gardant les accents.', en: 'Return an indented JSON string, keeping the accented characters.' },
		[
			['to_json({"a": 1})', '\'{\\n  "a": 1\\n}\''],
			['to_json({})', "'{}'"]
		],
		['return', 'json.dumps(', 'obj,', 'indent=2,', 'ensure_ascii=False', ')'],
		['json.dump(obj)', 'str(obj)', 'json.dumps(obj, ascii=True)'],
		{ fr: '`ensure_ascii=False` garde les caractères accentués ; `dumps` renvoie une chaîne, `dump` écrit un fichier.', en: '`ensure_ascii=False` keeps accented characters; `dumps` returns a string, `dump` writes to a file.' },
		'return json.dumps(obj, indent=2, ensure_ascii=False)'
	),
	d(
		'moyen',
		{ fr: 'Lister des fichiers', en: 'List files' },
		'def csv_files(folder):',
		{ fr: 'Renvoie les chemins des CSV du dossier, triés.', en: 'Return the paths of the CSVs in the folder, sorted.' },
		[
			['csv_files("data")', '[PosixPath(\'data/a.csv\')]'],
			['csv_files("vide")', '[]']
		],
		['return', 'sorted(', 'Path(folder)', '.glob(', '"*.csv"', '))'],
		['os.listdir(folder)', 'glob("*.csv")', 'Path(folder).ls("*.csv")'],
		{ fr: '`Path.glob` renvoie un itérateur de `Path` ; `sorted` le rend déterministe.', en: '`Path.glob` returns an iterator of `Path`; `sorted` makes it deterministic.' },
		'return sorted(Path(folder).glob("*.csv"))'
	),
	d(
		'moyen',
		{ fr: 'Écart entre deux dates ISO', en: 'Gap between two ISO dates' },
		'def days_between(start, end):',
		{ fr: 'Renvoie le nombre de jours entre deux dates au format AAAA-MM-JJ.', en: 'Return the number of days between two dates in YYYY-MM-DD format.' },
		[
			['days_between("2024-07-01", "2024-07-10")', '9'],
			['days_between("2024-01-01", "2024-01-01")', '0']
		],
		['return', '(', 'date.fromisoformat(end)', '-', 'date.fromisoformat(start)', ')', '.days'],
		['date(end) - date(start)', '(end - start).days', 'timedelta(end, start)'],
		{ fr: '`date.fromisoformat` évite `strptime` pour le format ISO ; la différence donne un `timedelta`.', en: '`date.fromisoformat` avoids `strptime` for the ISO format; the difference gives a `timedelta`.' },
		'return (date.fromisoformat(end) - date.fromisoformat(start)).days'
	),
	d(
		'difficile',
		{ fr: 'Analyser un format de date français', en: 'Parse a French date format' },
		'def parse_dates(lines):',
		{ fr: 'Convertit des dates "JJ/MM/AAAA" en objets date.', en: 'Convert "DD/MM/YYYY" dates into date objects.' },
		[
			['parse_dates(["01/07/2024"])', '[datetime.date(2024, 7, 1)]'],
			['parse_dates([])', '[]']
		],
		['return', '[datetime.strptime(', 's,', '"%d/%m/%Y"', ')', '.date()', 'for s in lines', ']'],
		['datetime.fromisoformat(s)', 'strptime(s, "%Y-%m-%d")', 'datetime.strptime(s)'],
		{ fr: '`strptime` renvoie un datetime ; `.date()` ne garde que la date.', en: '`strptime` returns a datetime; `.date()` keeps only the date.' },
		'return [datetime.strptime(s, "%d/%m/%Y").date() for s in lines]'
	)
];
