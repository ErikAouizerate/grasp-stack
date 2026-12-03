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
	d({
		level: 'facile',
		title: { fr: 'Lire le schéma déclaré', en: 'Read the declared schema' },
		signature: articles,
		prompt: {
			fr: 'Liste les colonnes de `articles` avec leur type déclaré.',
			en: 'List the columns of `articles` with their declared type.'
		},
		examples: [
			['', '0|id|INTEGER|0|NULL|1\n1|nom|TEXT|1|NULL|0\n2|prix|REAL|1|NULL|0'],
			[
				'ALTER TABLE articles ADD COLUMN stock INTEGER NOT NULL DEFAULT 0;',
				'0|id|INTEGER|0|NULL|1\n1|nom|TEXT|1|NULL|0\n2|prix|REAL|1|NULL|0\n3|stock|INTEGER|1|0|0'
			]
		],
		solution: 'PRAGMA table_info(articles);',
		hints: [
			{
				fr: "Ce sont les métadonnées de la table qu'il faut lire, pas ses lignes : une ligne par colonne en sortie.",
				en: 'The table metadata is what to read, not its rows: one row per column in the output.'
			},
			{
				fr: '`PRAGMA table_info(articles)` renvoie une ligne par colonne, sans passer par un `SELECT`.',
				en: '`PRAGMA table_info(articles)` returns one row per column, without going through a `SELECT`.'
			}
		],
		why: {
			fr: '`table_info` renvoie une ligne par colonne, avec le type déclaré tel qu’écrit, pas le type stocké.',
			en: '`table_info` returns one row per column, with the declared type as written, not the stored one.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Codes sans clé', en: 'Rows with no key' },
		signature: codes,
		prompt: {
			fr: 'Compte les lignes dont le `code` est `NULL`.',
			en: 'Count the rows whose `code` is `NULL`.'
		},
		examples: [
			['', '1'],
			["INSERT INTO codes (libelle) VALUES ('sans code');", '2']
		],
		solution: 'SELECT count(*) FROM codes WHERE code IS NULL;',
		hints: [
			{
				fr: "La clé primaire texte n'empêche pas l'absence : il faut compter les lignes qui n'ont pas de valeur.",
				en: 'A text primary key does not prevent absence: count the rows that carry no value.'
			},
			{
				fr: '`count(*)` avec un `WHERE code IS NULL`, jamais `code = NULL`.',
				en: '`count(*)` with a `WHERE code IS NULL`, never `code = NULL`.'
			}
		],
		why: {
			fr: '`code = NULL` ne renvoie jamais rien : seul `IS NULL` teste l’absence, et la PK texte en laisse passer plusieurs.',
			en: '`code = NULL` never matches anything: only `IS NULL` tests absence, and a text PK lets several through.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Affinité d’une colonne de date', en: 'Affinity of a date column' },
		signature: mesures,
		prompt: {
			fr: 'Affiche `quand` et son type stocké, ligne par ligne, dans l’ordre d’insertion.',
			en: 'Show `quand` and its stored type, row by row, in insertion order.'
		},
		examples: [
			['', '2024|integer\n2024-01-15|text\n12.5|real'],
			[
				"INSERT INTO mesures (quand) VALUES ('7');",
				'2024|integer\n2024-01-15|text\n12.5|real\n7|integer'
			]
		],
		solution: 'SELECT quand, typeof(quand) FROM mesures ORDER BY rowid;',
		hints: [
			{
				fr: "Deux valeurs qui se ressemblent ne sont pas stockées pareil : c'est la classe réelle qui compte.",
				en: 'Two similar-looking values are not stored the same way: the real class is what counts.'
			},
			{
				fr: "`typeof(quand)` donne la classe de stockage, et `ORDER BY rowid` garde l'ordre d'insertion.",
				en: '`typeof(quand)` gives the storage class, and `ORDER BY rowid` keeps the insertion order.'
			}
		],
		why: {
			fr: "`TIMESTAMP` n’a pas d’affinité texte : son affinité NUMERIC range `'2024'` en entier, la date complète reste du texte.",
			en: "`TIMESTAMP` has no text affinity: its NUMERIC affinity stores `'2024'` as an integer, while a full date stays text."
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Valeurs hors du type', en: 'Values outside the type' },
		signature: valeurs,
		prompt: {
			fr: 'Liste les lignes dont `v` n’est pas stocké comme un entier, dans l’ordre d’insertion.',
			en: 'List the rows whose `v` is not stored as an integer, in insertion order.'
		},
		examples: [
			['', 'abc|text\n3.5|real'],
			["INSERT INTO t (v) VALUES ('7x');", 'abc|text\n3.5|real\n7x|text']
		],
		solution: "SELECT v, typeof(v) FROM t WHERE typeof(v) <> 'integer' ORDER BY rowid;",
		hints: [
			{
				fr: "L'affinité convertit ce qu'elle peut : ce qui reste hors du type n'est visible qu'à l'exécution.",
				en: 'Affinity converts what it can: what stays outside the type is visible only at run time.'
			},
			{
				fr: "Filtre sur `typeof(v) <> 'integer'` et trie par `rowid` pour l'ordre d'insertion.",
				en: "Filter on `typeof(v) <> 'integer'` and sort by `rowid` for insertion order."
			}
		],
		why: {
			fr: "L’affinité `INT` convertit `'12'` mais pas `'abc'` : `typeof` montre ce qui est réellement stocké.",
			en: "`INT` affinity converts `'12'` but not `'abc'`: `typeof` shows what is really stored."
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Clés étrangères actives ?', en: 'Are foreign keys on?' },
		signature: commandes,
		prompt: {
			fr: 'Affiche l’état du réglage `foreign_keys` de la connexion.',
			en: 'Show the state of the connection’s `foreign_keys` setting.'
		},
		examples: [
			['', '0'],
			['PRAGMA foreign_keys = ON;', '1']
		],
		solution: 'PRAGMA foreign_keys;',
		hints: [
			{
				fr: "Le réglage est propre à la connexion : sa valeur par défaut n'est pas celle qu'on imagine.",
				en: 'The setting belongs to the connection: its default value is not the one people assume.'
			},
			{
				fr: "`PRAGMA foreign_keys` se consulte seule, sans valeur ni parenthèses, et s'écrit avec `= ON`.",
				en: '`PRAGMA foreign_keys` is read on its own, with no value, and written with `= ON`.'
			}
		],
		why: {
			fr: 'Le pragma se lit sans valeur et s’écrit avec `= ON` : désactivé par défaut, il ne vaut que pour la connexion.',
			en: 'The pragma reads with no value and writes with `= ON`: off by default, it only holds for the connection.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Index uniques', en: 'Unique indexes' },
		signature: annuaire,
		prompt: {
			fr: 'Compte les index uniques de `clients` en interrogeant `pragma_index_list` comme une table.',
			en: 'Count the unique indexes of `clients` by querying `pragma_index_list` as a table.'
		},
		examples: [
			['', '1'],
			['CREATE UNIQUE INDEX idx_clients_ville_unique ON clients (ville);', '2']
		],
		solution: `SELECT count(*) FROM pragma_index_list('clients') WHERE "unique" = 1;`,
		hints: [
			{
				fr: "L'index unique vient d'une contrainte de table : c'est le catalogue qu'il faut interroger, pas les données.",
				en: 'The unique index comes from a table constraint: query the catalogue, not the data.'
			},
			{
				fr: "`pragma_index_list` s'utilise comme une table, avec sa colonne `unique` entre guillemets.",
				en: '`pragma_index_list` works like a table, with its `unique` column in double quotes.'
			}
		],
		why: {
			fr: '`pragma_index_list` est aussi une fonction table ; `unique` est un mot réservé, d’où les guillemets.',
			en: '`pragma_index_list` is also a table function; `unique` is a keyword, hence the quotes.'
		}
	})
];
