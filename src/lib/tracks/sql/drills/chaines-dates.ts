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
	d({
		level: 'facile',
		title: { fr: 'Nettoyer les noms', en: 'Clean the names' },
		signature: clients,
		prompt: {
			fr: 'Affiche chaque `nom` sans les espaces qui l’entourent, dans l’ordre des `id`.',
			en: 'Show each `nom` without its surrounding spaces, in `id` order.'
		},
		examples: [
			['', 'Ada\nBo\nCy\nDee  Ann'],
			["INSERT INTO clients (nom) VALUES ('  Zoé  ');", 'Ada\nBo\nCy\nDee  Ann\nZoé']
		],
		solution: 'SELECT trim(nom) FROM clients ORDER BY id;',
		hints: [
			{
				fr: 'Les espaces sont sur les bords, pas au milieu : le nom doit garder ses espaces internes.',
				en: 'The spaces sit on the edges, not in the middle: the name keeps its inner spaces.'
			},
			{
				fr: "`trim`, une fonction de chaîne, s'applique directement à `nom` dans le `SELECT`.",
				en: '`trim`, a string function, applies directly to `nom` inside the `SELECT`.'
			}
		],
		why: {
			fr: '`trim` enlève les espaces des deux bords et laisse ceux du milieu : `replace` les enlèverait tous.',
			en: '`trim` strips spaces from both edges and keeps the inner ones: `replace` would remove every one.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Extraire l’année', en: 'Extract the year' },
		signature: mesures,
		prompt: {
			fr: 'Affiche chaque `jour` et ses quatre derniers caractères, dans l’ordre des `id`.',
			en: 'Show each `jour` and its last four characters, in `id` order.'
		},
		examples: [
			['', '05/01/2024|2024\n31/12/2023|2023'],
			[
				"INSERT INTO mesures (jour) VALUES ('01/07/2025');",
				'05/01/2024|2024\n31/12/2023|2023\n01/07/2025|2025'
			]
		],
		solution: 'SELECT jour, substr(jour, 7, 4) FROM mesures ORDER BY id;',
		hints: [
			{
				fr: "L'année est en fin de chaîne, à une position fixe : le format de la date ne bouge pas.",
				en: 'The year sits at the end of the string at a fixed position: the date format never moves.'
			},
			{
				fr: '`substr` prend la position de départ puis la longueur, en comptant à partir de 1.',
				en: '`substr` takes the start position then the length, counting from 1.'
			}
		],
		why: {
			fr: '`substr` compte à partir de 1 : `7, 4` prend la fin de la chaîne, pas le premier groupe de quatre.',
			en: '`substr` counts from 1: `7, 4` takes the end of the string, not the first group of four.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Formes de dates', en: 'Date shapes' },
		signature: jours,
		prompt: {
			fr: 'Liste les `jour` qui ont exactement la forme `????-??-??`, triés par ordre alphabétique.',
			en: 'List the `jour` values that have exactly the shape `????-??-??`, sorted alphabetically.'
		},
		examples: [
			['', '2024-01-05'],
			["INSERT INTO jours (jour) VALUES ('2024-13-01');", '2024-01-05\n2024-13-01']
		],
		solution: "SELECT jour FROM jours WHERE jour GLOB '????-??-??' ORDER BY jour;",
		hints: [
			{
				fr: 'Seule la forme compte ici, pas la validité calendaire : chaque caractère doit être à sa place.',
				en: 'Only the shape matters here, not calendar validity: every character must sit in its place.'
			},
			{
				fr: '`GLOB` avec le motif `????-??-??`, où `?` vaut exactement un caractère.',
				en: '`GLOB` with the pattern `????-??-??`, where `?` stands for exactly one character.'
			}
		],
		why: {
			fr: '`GLOB` vérifie une forme caractère par caractère, pas un calendrier : `2024-13-01` passe, `date()` la refuserait.',
			en: '`GLOB` checks a character-by-character shape, not a calendar: `2024-13-01` passes where `date()` would refuse it.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Afficher en JJ/MM/AAAA', en: 'Display as DD/MM/YYYY' },
		signature: livraisons,
		prompt: {
			fr: 'Affiche chaque `jour` au format `JJ/MM/AAAA`, dans l’ordre des `id`.',
			en: 'Show each `jour` in `DD/MM/YYYY` format, in `id` order.'
		},
		examples: [
			['', '29/02/2024\n01/12/2023'],
			["INSERT INTO livraisons (jour) VALUES ('2024-01-05');", '29/02/2024\n01/12/2023\n05/01/2024']
		],
		solution: "SELECT strftime('%d/%m/%Y', jour) FROM livraisons ORDER BY id;",
		hints: [
			{
				fr: "C'est l'affichage qui change, pas la valeur stockée : la date reste au format ISO en base.",
				en: 'The display changes, not the stored value: the date stays ISO in the table.'
			},
			{
				fr: 'Le formatage de date passe par `strftime` et un motif `%d/%m/%Y`.',
				en: 'Date formatting goes through `strftime` and a `%d/%m/%Y` pattern.'
			}
		],
		why: {
			fr: '`strftime` écrit le format demandé ; une date réécrite en `JJ/MM/AAAA` ne se relit plus avec `date()`.',
			en: '`strftime` writes the requested format; a date rewritten as `DD/MM/YYYY` no longer reads back through `date()`.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Délai en jours', en: 'Delay in days' },
		signature: commandes,
		prompt: {
			fr: 'Affiche l’`id` et le délai en jours entre `depart` et `arrivee`, dans l’ordre des `id`.',
			en: 'Show the `id` and the delay in days between `depart` and `arrivee`, in `id` order.'
		},
		examples: [
			['', '1|14.0\n2|21.0\n3|NULL'],
			[
				"INSERT INTO commandes (depart, arrivee) VALUES ('2024-03-01', '2024-03-01');",
				'1|14.0\n2|21.0\n3|NULL\n4|0.0'
			]
		],
		solution: 'SELECT id, julianday(arrivee) - julianday(depart) FROM commandes ORDER BY id;',
		hints: [
			{
				fr: "Deux dates ne se soustraient pas directement en jours : il faut d'abord les ramener à un nombre.",
				en: 'Two dates do not subtract into days directly: first reduce each one to a number.'
			},
			{
				fr: '`julianday` convertit chaque date en réel ; la soustraction des deux donne des jours.',
				en: '`julianday` turns each date into a real; subtracting the two yields days.'
			}
		],
		why: {
			fr: '`julianday` rend chaque date réelle, la soustraction donne des jours ; une arrivée `NULL` rend le délai `NULL`.',
			en: '`julianday` turns each date into a real, the subtraction yields days; a `NULL` arrival makes the delay `NULL`.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Dernier jour du mois', en: 'Last day of the month' },
		signature: abos,
		prompt: {
			fr: 'Affiche `debut` et le dernier jour de son mois, dans l’ordre des `id`.',
			en: 'Show `debut` and the last day of its month, in `id` order.'
		},
		examples: [
			['', '2024-01-31|2024-01-31\n2024-02-10|2024-02-29\n2023-12-01|2023-12-31'],
			[
				"INSERT INTO abos (debut) VALUES ('2023-02-01');",
				'2024-01-31|2024-01-31\n2024-02-10|2024-02-29\n2023-12-01|2023-12-31\n2023-02-01|2023-02-28'
			]
		],
		solution:
			"SELECT debut, date(debut, 'start of month', '+1 month', '-1 day') FROM abos ORDER BY id;",
		hints: [
			{
				fr: "Les mois n'ont pas tous la même longueur : le calcul doit en tenir compte sans table de correspondance.",
				en: 'Months do not all last the same: the computation must cope without a lookup table.'
			},
			{
				fr: '`date` accepte des modificateurs enchaînés : `start of month`, `+1 month`, `-1 day`.',
				en: '`date` accepts chained modifiers: `start of month`, `+1 month`, `-1 day`.'
			}
		],
		why: {
			fr: 'Passer par le premier du mois évite le débordement : `+1 month` puis `-1 day` donne le dernier jour réel.',
			en: 'Going through the first of the month avoids the overflow: `+1 month` then `-1 day` gives the real last day.'
		}
	})
];
