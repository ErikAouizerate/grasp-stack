import { d } from './helpers.ts';

const articles = `CREATE TABLE articles (
  id INTEGER PRIMARY KEY,
  nom TEXT NOT NULL,
  prix REAL NOT NULL
);
INSERT INTO articles (nom, prix) VALUES ('clou', 0.15), ('vis', 0.08);`;

const codes = `CREATE TABLE codes (
  code TEXT PRIMARY KEY,
  libelle TEXT NOT NULL
);
INSERT INTO codes (code, libelle) VALUES ('C1', 'départ'), ('C2', 'arrivée'), (NULL, 'orphelin');`;

const mesures = `CREATE TABLE mesures (
  id INTEGER PRIMARY KEY,
  quand TIMESTAMP
);
INSERT INTO mesures (quand) VALUES ('2024'), ('2024-01-15'), ('12.5');`;

const valeurs = `CREATE TABLE t (
  v INT
);
INSERT INTO t (v) VALUES (1), ('12'), ('abc'), (3.5);`;

const commandes = `CREATE TABLE clients (
  id INTEGER PRIMARY KEY,
  nom TEXT NOT NULL
);
CREATE TABLE commandes (
  id INTEGER PRIMARY KEY,
  client_id INTEGER NOT NULL REFERENCES clients (id),
  total REAL NOT NULL
);
INSERT INTO clients (nom) VALUES ('Ada'), ('Bo');
INSERT INTO commandes (client_id, total) VALUES (1, 99.0);`;

const annuaire = `CREATE TABLE clients (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL,
  ville TEXT
);
INSERT INTO clients (email, ville) VALUES ('ada@ex.fr', 'Brest'), ('bo@ex.fr', 'Lyon');
CREATE UNIQUE INDEX idx_clients_email ON clients (email);
CREATE INDEX idx_clients_ville ON clients (ville);`;

export const drills = [
	d(
		'facile',
		{ fr: 'Lire le schéma déclaré', en: 'Read the declared schema' },
		articles,
		{
			fr: 'Liste les colonnes de `articles` avec leur type déclaré.',
			en: 'List the columns of `articles` with their declared type.'
		},
		[
			['', '0|id|INTEGER|0|NULL|1\n1|nom|TEXT|1|NULL|0\n2|prix|REAL|1|NULL|0'],
			[
				'ALTER TABLE articles ADD COLUMN stock INTEGER NOT NULL DEFAULT 0;',
				'0|id|INTEGER|0|NULL|1\n1|nom|TEXT|1|NULL|0\n2|prix|REAL|1|NULL|0\n3|stock|INTEGER|1|0|0'
			]
		],
		['PRAGMA', 'table_info', '(', 'articles', ')', ';'],
		['SELECT * FROM articles', 'PRAGMA index_list(articles)', 'SELECT sql FROM sqlite_master'],
		{
			fr: '`table_info` renvoie une ligne par colonne, avec le type déclaré tel qu’écrit, pas le type stocké.',
			en: '`table_info` returns one row per column, with the declared type as written, not the stored one.'
		},
		'PRAGMA table_info(articles);'
	),
	d(
		'facile',
		{ fr: 'Codes sans clé', en: 'Rows with no key' },
		codes,
		{
			fr: 'Compte les lignes dont le `code` est `NULL`.',
			en: 'Count the rows whose `code` is `NULL`.'
		},
		[
			['', '1'],
			["INSERT INTO codes (libelle) VALUES ('sans code');", '2']
		],
		['SELECT', 'count', '(', '*', ')', 'FROM', 'codes', 'WHERE', 'code', 'IS', 'NULL', ';'],
		['WHERE code = NULL', "WHERE code = ''", 'count(code)'],
		{
			fr: '`code = NULL` ne renvoie jamais rien : seul `IS NULL` teste l’absence, et la PK texte en laisse passer plusieurs.',
			en: '`code = NULL` never matches anything: only `IS NULL` tests absence, and a text PK lets several through.'
		},
		'SELECT count(*) FROM codes WHERE code IS NULL;'
	),
	d(
		'moyen',
		{ fr: 'Affinité d’une colonne de date', en: 'Affinity of a date column' },
		mesures,
		{
			fr: 'Affiche `quand` et son type stocké, ligne par ligne, dans l’ordre d’insertion.',
			en: 'Show `quand` and its stored type, row by row, in insertion order.'
		},
		[
			['', '2024|integer\n2024-01-15|text\n12.5|real'],
			[
				"INSERT INTO mesures (quand) VALUES ('7');",
				'2024|integer\n2024-01-15|text\n12.5|real\n7|integer'
			]
		],
		['SELECT', 'quand', ',', 'typeof', '(', 'quand', ')', 'FROM', 'mesures', 'ORDER', 'BY', 'rowid', ';'],
		["CAST(quand AS TEXT)", "typeof('quand')", 'ORDER BY quand'],
		{
			fr: '`TIMESTAMP` n’a pas d’affinité texte : son affinité NUMERIC range `\'2024\'` en entier, la date complète reste du texte.',
			en: '`TIMESTAMP` has no text affinity: its NUMERIC affinity stores `\'2024\'` as an integer, while a full date stays text.'
		},
		'SELECT quand, typeof(quand) FROM mesures ORDER BY rowid;'
	),
	d(
		'moyen',
		{ fr: 'Valeurs hors du type', en: 'Values outside the type' },
		valeurs,
		{
			fr: 'Liste les lignes dont `v` n’est pas stocké comme un entier, dans l’ordre d’insertion.',
			en: 'List the rows whose `v` is not stored as an integer, in insertion order.'
		},
		[
			['', 'abc|text\n3.5|real'],
			["INSERT INTO t (v) VALUES ('7x');", 'abc|text\n3.5|real\n7x|text']
		],
		[
			'SELECT',
			'v',
			',',
			'typeof',
			'(',
			'v',
			')',
			'FROM',
			't',
			'WHERE',
			'typeof',
			'(',
			'v',
			')',
			'<>',
			"'integer'",
			'ORDER',
			'BY',
			'rowid',
			';'
		],
		["WHERE v <> 'integer'", "WHERE typeof(v) = 'integer'", 'ORDER BY v'],
		{
			fr: 'L’affinité `INT` convertit `\'12\'` mais pas `\'abc\'` : `typeof` montre ce qui est réellement stocké.',
			en: '`INT` affinity converts `\'12\'` but not `\'abc\'`: `typeof` shows what is really stored.'
		},
		"SELECT v, typeof(v) FROM t WHERE typeof(v) <> 'integer' ORDER BY rowid;"
	),
	d(
		'moyen',
		{ fr: 'Clés étrangères actives ?', en: 'Are foreign keys on?' },
		commandes,
		{
			fr: 'Affiche l’état du réglage `foreign_keys` de la connexion.',
			en: 'Show the state of the connection’s `foreign_keys` setting.'
		},
		[
			['', '0'],
			['PRAGMA foreign_keys = ON;', '1']
		],
		['PRAGMA', 'foreign_keys', ';'],
		['PRAGMA foreign_keys = 1;', 'PRAGMA foreign_key_list', 'SELECT foreign_keys;'],
		{
			fr: 'Le pragma se lit sans valeur et s’écrit avec `= ON` : désactivé par défaut, il ne vaut que pour la connexion.',
			en: 'The pragma reads with no value and writes with `= ON`: off by default, it only holds for the connection.'
		},
		'PRAGMA foreign_keys;'
	),
	d(
		'difficile',
		{ fr: 'Index uniques', en: 'Unique indexes' },
		annuaire,
		{
			fr: 'Compte les index uniques de `clients` en interrogeant `pragma_index_list` comme une table.',
			en: 'Count the unique indexes of `clients` by querying `pragma_index_list` as a table.'
		},
		[
			['', '1'],
			['CREATE UNIQUE INDEX idx_clients_ville_unique ON clients (ville);', '2']
		],
		[
			'SELECT',
			'count',
			'(',
			'*',
			')',
			'FROM',
			'pragma_index_list',
			'(',
			"'clients'",
			')',
			'WHERE',
			'"unique"',
			'=',
			'1',
			';'
		],
		['WHERE unique = 1', 'FROM pragma_index_info', "FROM index_list('clients')"],
		{
			fr: '`pragma_index_list` est aussi une fonction table ; `unique` est un mot réservé, d’où les guillemets.',
			en: '`pragma_index_list` is also a table function; `unique` is a keyword, hence the quotes.'
		},
		`SELECT count(*) FROM pragma_index_list('clients') WHERE "unique" = 1;`
	)
];
