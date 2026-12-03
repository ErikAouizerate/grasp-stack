import { d } from './helpers.ts';

const clients = `CREATE TABLE clients (
  id INTEGER PRIMARY KEY,
  nom TEXT NOT NULL
);
INSERT INTO clients (nom) VALUES ('  Ada '), ('Bo  '), ('  Cy'), ('Dee  Ann ');`;

const mesures = `CREATE TABLE mesures (
  id INTEGER PRIMARY KEY,
  jour TEXT NOT NULL
);
INSERT INTO mesures (jour) VALUES ('05/01/2024'), ('31/12/2023');`;

const jours = `CREATE TABLE jours (
  id INTEGER PRIMARY KEY,
  jour TEXT NOT NULL
);
INSERT INTO jours (jour) VALUES ('2024-01-05'), ('2024-1-05'), ('05/01/2024'), ('2024-01-05 ');`;

const livraisons = `CREATE TABLE livraisons (
  id INTEGER PRIMARY KEY,
  jour TEXT NOT NULL
);
INSERT INTO livraisons (jour) VALUES ('2024-02-29'), ('2023-12-01');`;

const commandes = `CREATE TABLE commandes (
  id INTEGER PRIMARY KEY,
  depart TEXT NOT NULL,
  arrivee TEXT
);
INSERT INTO commandes (depart, arrivee) VALUES ('2024-01-01', '2024-01-15'), ('2024-02-10', '2024-03-02'), ('2024-03-01', NULL);`;

const abos = `CREATE TABLE abos (
  id INTEGER PRIMARY KEY,
  debut TEXT NOT NULL
);
INSERT INTO abos (debut) VALUES ('2024-01-31'), ('2024-02-10'), ('2023-12-01');`;

export const drills = [
	d(
		'facile',
		{ fr: 'Nettoyer les noms', en: 'Clean the names' },
		clients,
		{
			fr: 'Affiche chaque `nom` sans les espaces qui l’entourent, dans l’ordre des `id`.',
			en: 'Show each `nom` without its surrounding spaces, in `id` order.'
		},
		[
			['', 'Ada\nBo\nCy\nDee  Ann'],
			["INSERT INTO clients (nom) VALUES ('  Zoé  ');", 'Ada\nBo\nCy\nDee  Ann\nZoé']
		],
		['SELECT', 'trim', '(', 'nom', ')', 'FROM', 'clients', 'ORDER', 'BY', 'id', ';'],
		["replace(nom, ' ', '')", 'ltrim(nom)', "trim(nom, '')"],
		{
			fr: '`trim` enlève les espaces des deux bords et laisse ceux du milieu : `replace` les enlèverait tous.',
			en: '`trim` strips spaces from both edges and keeps the inner ones: `replace` would remove every one.'
		},
		'SELECT trim(nom) FROM clients ORDER BY id;'
	),
	d(
		'facile',
		{ fr: 'Extraire l’année', en: 'Extract the year' },
		mesures,
		{
			fr: 'Affiche chaque `jour` et ses quatre derniers caractères, dans l’ordre des `id`.',
			en: 'Show each `jour` and its last four characters, in `id` order.'
		},
		[
			['', '05/01/2024|2024\n31/12/2023|2023'],
			[
				"INSERT INTO mesures (jour) VALUES ('01/07/2025');",
				'05/01/2024|2024\n31/12/2023|2023\n01/07/2025|2025'
			]
		],
		[
			'SELECT',
			'jour',
			',',
			'substr',
			'(',
			'jour',
			',',
			'7',
			',',
			'4',
			')',
			'FROM',
			'mesures',
			'ORDER',
			'BY',
			'id',
			';'
		],
		['substr(jour, 6, 4)', 'substr(jour, 0, 4)', 'date(jour)'],
		{
			fr: '`substr` compte à partir de 1 : `7, 4` prend la fin de la chaîne, pas le premier groupe de quatre.',
			en: '`substr` counts from 1: `7, 4` takes the end of the string, not the first group of four.'
		},
		'SELECT jour, substr(jour, 7, 4) FROM mesures ORDER BY id;'
	),
	d(
		'moyen',
		{ fr: 'Formes de dates', en: 'Date shapes' },
		jours,
		{
			fr: 'Liste les `jour` qui ont exactement la forme `????-??-??`, triés par ordre alphabétique.',
			en: 'List the `jour` values that have exactly the shape `????-??-??`, sorted alphabetically.'
		},
		[
			['', '2024-01-05'],
			["INSERT INTO jours (jour) VALUES ('2024-13-01');", '2024-01-05\n2024-13-01']
		],
		[
			'SELECT',
			'jour',
			'FROM',
			'jours',
			'WHERE',
			'jour',
			'GLOB',
			"'????-??-??'",
			'ORDER',
			'BY',
			'jour',
			';'
		],
		["LIKE '____-__-__'", "GLOB '____-__-__'", "LIKE '%????-??-??%'"],
		{
			fr: '`GLOB` vérifie une forme caractère par caractère, pas un calendrier : `2024-13-01` passe, `date()` la refuserait.',
			en: '`GLOB` checks a character-by-character shape, not a calendar: `2024-13-01` passes where `date()` would refuse it.'
		},
		"SELECT jour FROM jours WHERE jour GLOB '????-??-??' ORDER BY jour;"
	),
	d(
		'moyen',
		{ fr: 'Afficher en JJ/MM/AAAA', en: 'Display as DD/MM/YYYY' },
		livraisons,
		{
			fr: 'Affiche chaque `jour` au format `JJ/MM/AAAA`, dans l’ordre des `id`.',
			en: 'Show each `jour` in `DD/MM/YYYY` format, in `id` order.'
		},
		[
			['', '29/02/2024\n01/12/2023'],
			[
				"INSERT INTO livraisons (jour) VALUES ('2024-01-05');",
				'29/02/2024\n01/12/2023\n05/01/2024'
			]
		],
		[
			'SELECT',
			'strftime',
			'(',
			"'%d/%m/%Y'",
			',',
			'jour',
			')',
			'FROM',
			'livraisons',
			'ORDER',
			'BY',
			'id',
			';'
		],
		["strftime('%Y-%m-%d', jour)", "strftime('%d/%m/%y', jour)", "date(jour, '%d/%m/%Y')"],
		{
			fr: '`strftime` écrit le format demandé ; une date réécrite en `JJ/MM/AAAA` ne se relit plus avec `date()`.',
			en: '`strftime` writes the requested format; a date rewritten as `DD/MM/YYYY` no longer reads back through `date()`.'
		},
		"SELECT strftime('%d/%m/%Y', jour) FROM livraisons ORDER BY id;"
	),
	d(
		'moyen',
		{ fr: 'Délai en jours', en: 'Delay in days' },
		commandes,
		{
			fr: 'Affiche l’`id` et le délai en jours entre `depart` et `arrivee`, dans l’ordre des `id`.',
			en: 'Show the `id` and the delay in days between `depart` and `arrivee`, in `id` order.'
		},
		[
			['', '1|14.0\n2|21.0\n3|NULL'],
			[
				"INSERT INTO commandes (depart, arrivee) VALUES ('2024-03-01', '2024-03-01');",
				'1|14.0\n2|21.0\n3|NULL\n4|0.0'
			]
		],
		[
			'SELECT',
			'id',
			',',
			'julianday',
			'(',
			'arrivee',
			')',
			'-',
			'julianday',
			'(',
			'depart',
			')',
			'FROM',
			'commandes',
			'ORDER',
			'BY',
			'id',
			';'
		],
		[
			'julianday(depart) - julianday(arrivee)',
			'date(arrivee) - date(depart)',
			'julianday(arrivee - depart)'
		],
		{
			fr: '`julianday` rend chaque date réelle, la soustraction donne des jours ; une arrivée `NULL` rend le délai `NULL`.',
			en: '`julianday` turns each date into a real, the subtraction yields days; a `NULL` arrival makes the delay `NULL`.'
		},
		'SELECT id, julianday(arrivee) - julianday(depart) FROM commandes ORDER BY id;'
	),
	d(
		'difficile',
		{ fr: 'Dernier jour du mois', en: 'Last day of the month' },
		abos,
		{
			fr: 'Affiche `debut` et le dernier jour de son mois, dans l’ordre des `id`.',
			en: 'Show `debut` and the last day of its month, in `id` order.'
		},
		[
			[
				'',
				'2024-01-31|2024-01-31\n2024-02-10|2024-02-29\n2023-12-01|2023-12-31'
			],
			[
				"INSERT INTO abos (debut) VALUES ('2023-02-01');",
				'2024-01-31|2024-01-31\n2024-02-10|2024-02-29\n2023-12-01|2023-12-31\n2023-02-01|2023-02-28'
			]
		],
		[
			'SELECT',
			'debut',
			',',
			'date',
			'(',
			'debut',
			',',
			"'start of month'",
			',',
			"'+1 month'",
			',',
			"'-1 day'",
			')',
			'FROM',
			'abos',
			'ORDER',
			'BY',
			'id',
			';'
		],
		[
			"date(debut, '+1 month', '-1 day')",
			"date(debut, 'start of month', '-1 day')",
			"date(debut, '+1 month', 'start of month')"
		],
		{
			fr: 'Passer par le premier du mois évite le débordement : `+1 month` puis `-1 day` donne le dernier jour réel.',
			en: 'Going through the first of the month avoids the overflow: `+1 month` then `-1 day` gives the real last day.'
		},
		"SELECT debut, date(debut, 'start of month', '+1 month', '-1 day') FROM abos ORDER BY id;"
	)
];
