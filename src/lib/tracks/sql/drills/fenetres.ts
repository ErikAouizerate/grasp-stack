import { d } from './helpers.ts';

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Rang dans chaque région', en: 'Rank inside each region' },
		signature:
			"CREATE TABLE ventes(region TEXT, montant INTEGER);\nINSERT INTO ventes VALUES ('nord', 100), ('nord', 250), ('sud', 40);",
		prompt: {
			fr: 'Numérote les ventes de 1 à n dans chaque région, de la plus grosse à la plus petite.',
			en: 'Number the sales from 1 to n inside each region, largest first.'
		},
		examples: [
			['', 'nord|250|1\nnord|100|2\nsud|40|1'],
			["INSERT INTO ventes VALUES ('est', 500);", 'est|500|1\nnord|250|1\nnord|100|2\nsud|40|1']
		],
		solution:
			'SELECT region, montant,\nrow_number() OVER (PARTITION BY region ORDER BY montant DESC) AS rang\nFROM ventes\nORDER BY region, rang;',
		hints: [
			{
				fr: 'Le compteur repart à 1 dans chaque région et suit le montant décroissant, sans fusionner les ex æquo.',
				en: 'The counter restarts at 1 in each region and follows the decreasing amount, without merging ties.'
			},
			{
				fr: '`row_number()` avec `OVER (PARTITION BY … ORDER BY …)` : deux clauses dans la fenêtre.',
				en: '`row_number()` with `OVER (PARTITION BY … ORDER BY …)`: two clauses inside the window.'
			}
		],
		why: {
			fr: '`row_number` numérote chaque ligne de la partition sans fusionner les ex æquo ; `PARTITION BY` remet le compteur à 1 par région.',
			en: '`row_number` numbers each row of the partition without merging ties; `PARTITION BY` restarts the counter at 1 per region.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Total du client sur chaque ligne', en: 'Customer total on every row' },
		signature:
			"CREATE TABLE commandes(client TEXT, montant INTEGER);\nINSERT INTO commandes VALUES ('ada', 10), ('ada', 25), ('bob', 7);",
		prompt: {
			fr: 'Affiche chaque commande avec le total de son client, sans perdre aucune ligne.',
			en: 'Show every order with its customer total, without losing a single row.'
		},
		examples: [
			['', 'ada|10|35\nada|25|35\nbob|7|7'],
			[
				"INSERT INTO commandes VALUES ('zoe', NULL);",
				'ada|10|35\nada|25|35\nbob|7|7\nzoe|NULL|NULL'
			]
		],
		solution:
			'SELECT client, montant,\nsum(montant) OVER (PARTITION BY client) AS total\nFROM commandes\nORDER BY client, montant;',
		hints: [
			{
				fr: 'Aucune ligne ne doit disparaître : le total du client se répète sur chacune de ses commandes.',
				en: 'No row may disappear: the customer total repeats on every one of their orders.'
			},
			{
				fr: "`sum(montant) OVER (PARTITION BY client)` : un agrégat suivi d'une fenêtre, sans `GROUP BY`.",
				en: '`sum(montant) OVER (PARTITION BY client)`: an aggregate followed by a window, with no `GROUP BY`.'
			}
		],
		why: {
			fr: 'La fenêtre couvre la partition entière et se pose sur chaque ligne ; `sum` sans `OVER` réduirait le résultat à un total unique.',
			en: 'The window covers the whole partition and lands on every row; `sum` without `OVER` would collapse the result to a single total.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Classement avec ex æquo', en: 'Ranking with ties' },
		signature:
			"CREATE TABLE scores(nom TEXT, score INTEGER);\nINSERT INTO scores VALUES ('ana', 90), ('bo', 90), ('cy', 70);",
		prompt: {
			fr: 'Classe les scores du plus haut au plus bas en laissant un trou après une égalité.',
			en: 'Rank the scores from highest to lowest, leaving a gap after a tie.'
		},
		examples: [
			['', 'ana|90|1\nbo|90|1\ncy|70|3'],
			["INSERT INTO scores VALUES ('di', 70);", 'ana|90|1\nbo|90|1\ncy|70|3\ndi|70|3']
		],
		solution:
			'SELECT nom, score,\nrank() OVER (ORDER BY score DESC) AS rang\nFROM scores\nORDER BY rang, nom;',
		hints: [
			{
				fr: 'Deux scores égaux partagent la même place, et la place qui suit reste vide.',
				en: 'Two equal scores share the same place, and the place after them stays empty.'
			},
			{
				fr: '`rank() OVER (ORDER BY score DESC)` laisse le trou ; `dense_rank` le comblerait.',
				en: '`rank() OVER (ORDER BY score DESC)` leaves the gap; `dense_rank` would fill it.'
			}
		],
		why: {
			fr: '`rank` partage le numéro des ex æquo et saute les places prises ; `dense_rank` les aurait serrées en 1, 1, 2.',
			en: '`rank` shares the number of ties and skips the places they take; `dense_rank` would have packed them as 1, 1, 2.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Écart avec la veille', en: 'Gap from the day before' },
		signature:
			"CREATE TABLE releves(jour TEXT, temp REAL);\nINSERT INTO releves VALUES ('lun', 12.5), ('mar', 14.0), ('mer', 11.0);",
		prompt: {
			fr: 'Affiche, pour chaque jour, l’écart de température avec le jour précédent.',
			en: 'Show, for each day, the temperature gap from the day before.'
		},
		examples: [
			['', 'lun|12.5|NULL\nmar|14.0|1.5\nmer|11.0|-3.0'],
			[
				"INSERT INTO releves VALUES ('jeu', 11.0);",
				'jeu|11.0|NULL\nlun|12.5|1.5\nmar|14.0|1.5\nmer|11.0|-3.0'
			]
		],
		solution:
			'SELECT jour, temp,\ntemp - lag(temp) OVER (ORDER BY jour) AS ecart\nFROM releves\nORDER BY jour;',
		hints: [
			{
				fr: "Chaque ligne a besoin de la précédente dans l'ordre des jours : la première n'a pas de veille.",
				en: 'Each row needs the previous one in day order: the first day has no day before it.'
			},
			{
				fr: '`lag(temp) OVER (ORDER BY jour)` lit la ligne précédente sans jointure.',
				en: '`lag(temp) OVER (ORDER BY jour)` reads the previous row with no join.'
			}
		],
		why: {
			fr: '`lag` lit la ligne précédente dans l’ordre de la fenêtre et rend `NULL` au premier jour ; `lead` lit la suivante.',
			en: '`lag` reads the previous row in the window order and returns `NULL` on the first day; `lead` reads the next one.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Cumul strict', en: 'Strict running total' },
		signature:
			"CREATE TABLE caisse(jour TEXT, montant INTEGER);\nINSERT INTO caisse VALUES ('lun', 10), ('mar', 20), ('mer', 20), ('jeu', 5);",
		prompt: {
			fr: 'Cumule les montants ligne par ligne, sans qu’une égalité fasse avancer le cumul de plusieurs lignes à la fois.',
			en: 'Accumulate the amounts row by row, without a tie advancing the total by several rows at once.'
		},
		examples: [
			['', 'jeu|5|5\nlun|10|15\nmar|20|35\nmer|20|55'],
			[
				"INSERT INTO caisse VALUES ('ven', 20);",
				'jeu|5|5\nlun|10|15\nmar|20|35\nmer|20|55\nven|20|75'
			]
		],
		solution:
			'SELECT jour, montant,\nsum(montant) OVER (ORDER BY montant ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS cumul\nFROM caisse\nORDER BY montant, jour;',
		hints: [
			{
				fr: "Un cumul ligne à ligne : une égalité ne doit pas faire avancer le total de plusieurs lignes d'un coup.",
				en: 'A row-by-row running total: a tie must not advance it by several rows at once.'
			},
			{
				fr: 'Un cadre explicite `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` dans le `OVER`.',
				en: 'An explicit `ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW` frame inside the `OVER`.'
			}
		],
		why: {
			fr: 'Sans `ROWS`, le cadre par défaut est `RANGE`, qui englobe les ex æquo : les montants égaux recevraient tous le même cumul final.',
			en: 'Without `ROWS` the default frame is `RANGE`, which swallows ties: equal amounts would all get the same final total.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Dernière valeur du relevé', en: 'Last value of the series' },
		signature:
			"CREATE TABLE releves(jour TEXT, temp REAL);\nINSERT INTO releves VALUES ('lun', 12.5), ('mar', 14.0), ('mer', 11.0);",
		prompt: {
			fr: 'Affiche sur chaque ligne la dernière température du relevé, même quand ce n’est pas la plus haute.',
			en: 'Show the last temperature of the series on every row, even when it is not the highest.'
		},
		examples: [
			['', 'lun|12.5|11.0\nmar|14.0|11.0\nmer|11.0|11.0'],
			["DELETE FROM releves WHERE jour = 'mer';", 'lun|12.5|14.0\nmar|14.0|14.0']
		],
		solution:
			'SELECT jour, temp,\nlast_value(temp) OVER (ORDER BY jour ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING) AS derniere\nFROM releves\nORDER BY jour;',
		hints: [
			{
				fr: "La dernière valeur est celle du bout de la série, pas la plus grande : chaque ligne doit l'afficher.",
				en: 'The last value is the one at the end of the series, not the largest: every row shows it.'
			},
			{
				fr: "`last_value(temp) OVER (…)` avec un cadre qui va jusqu'à `UNBOUNDED FOLLOWING`.",
				en: '`last_value(temp) OVER (…)` with a frame that runs to `UNBOUNDED FOLLOWING`.'
			}
		],
		why: {
			fr: 'Le cadre par défaut s’arrête à la ligne courante : `last_value` y lit la ligne elle-même, sauf si `UNBOUNDED FOLLOWING` va jusqu’au bout de la partition.',
			en: 'The default frame stops at the current row: `last_value` then reads the row itself, unless `UNBOUNDED FOLLOWING` runs to the end of the partition.'
		}
	})
];
