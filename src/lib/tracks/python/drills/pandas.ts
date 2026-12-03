import { d } from './helpers.ts';

/**
 * The drills read a `df` built here, never typed by the reader: the page shows
 * this setup above the editor, so the answer starts at the function body.
 */
const setup = [
	'import pandas as pd',
	'df = pd.DataFrame({"station": ["A", "A", "B", "B"], "month": [1, 2, 1, 2], "temp": [10.0, 20.0, 30.0, 40.0]})'
];

/**
 * The `load` drill reads a path, so its fixture is the CSV itself: the same
 * setup seam, written into the guest's working directory before the run.
 */
const csvSetup = [
	'import pandas as pd',
	'Path("obs.csv").write_text("date,station,temp\\n2024-01-01,A,10\\n2024-01-02,B,-\\n")',
	'Path("vide.csv").write_text("date,station,temp\\n")'
];

export const drills = [
	d({
		level: 'facile',
		title: { fr: 'Top n par une colonne', en: 'Top n by a column' },
		signature: 'def hottest(df, n):',
		prompt: {
			fr: 'Renvoie les n lignes de température maximale.',
			en: 'Return the n rows with the highest temperature.'
		},
		examples: [
			[
				"hottest(df, 3).to_dict('records')",
				"[{'station': 'B', 'month': 2, 'temp': 40.0}, {'station': 'B', 'month': 1, 'temp': 30.0}, {'station': 'A', 'month': 2, 'temp': 20.0}]"
			],
			["hottest(df, 0).to_dict('records')", '[]']
		],
		setup,
		solution: 'return df.nlargest(n, "temp")',
		hints: [
			{
				fr: 'Le paramètre `n` reste petit devant le nombre de lignes, et le résultat sort déjà du plus chaud au plus froid.',
				en: 'The parameter `n` stays small against the row count, and the result already comes out hottest first.'
			},
			{
				fr: '`DataFrame.nlargest(n, "temp")` trie et tronque en un seul appel.',
				en: '`DataFrame.nlargest(n, "temp")` sorts and truncates in a single call.'
			}
		],
		why: {
			fr: '`nlargest` évite de trier tout le DataFrame quand n est petit.',
			en: '`nlargest` avoids sorting the whole DataFrame when n is small.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Moyenne par station', en: 'Mean per station' },
		signature: 'def mean_temp(df):',
		prompt: {
			fr: 'Renvoie la température moyenne par station.',
			en: 'Return the mean temperature per station.'
		},
		examples: [
			['mean_temp(df).to_dict()', "{'A': 15.0, 'B': 35.0}"],
			['mean_temp(pd.DataFrame({"station": [], "temp": []})).to_dict()', '{}']
		],
		setup,
		solution: 'return df.groupby("station")["temp"].mean()',
		hints: [
			{
				fr: "Une moyenne par station : regrouper les lignes d'abord, réduire la colonne des températures ensuite.",
				en: 'One mean per station: group the rows first, reduce the temperature column afterwards.'
			},
			{
				fr: '`groupby("station")["temp"]` puis `.mean()` : la colonne entre crochets limite le calcul.',
				en: '`groupby("station")["temp"]` then `.mean()`: the column in brackets narrows the computation.'
			}
		],
		why: {
			fr: '`groupby(clé)[colonne].mean()` réduit chaque groupe à une valeur.',
			en: '`groupby(key)[column].mean()` reduces each group to a single value.'
		}
	}),
	d({
		level: 'facile',
		title: { fr: 'Compter les manquants', en: 'Count missing values' },
		signature: 'def missing(df):',
		prompt: {
			fr: 'Renvoie le nombre de valeurs manquantes par colonne.',
			en: 'Return the number of missing values per column.'
		},
		examples: [
			['missing(pd.DataFrame({"a": [1, None], "b": [None, None]})).to_dict()', "{'a': 1, 'b': 2}"],
			['missing(df).to_dict()', "{'station': 0, 'month': 0, 'temp': 0}"]
		],
		setup,
		solution: 'return df.isna().sum()',
		hints: [
			{
				fr: "Un manquant n'est égal à rien, pas même à lui-même : il faut un test dédié, mené colonne par colonne.",
				en: 'A missing value equals nothing, not even itself: it needs a dedicated test, column by column.'
			},
			{
				fr: '`df.isna()` donne un masque booléen, et `.sum()` additionne les `True` de chaque colonne.',
				en: '`df.isna()` gives a boolean mask, and `.sum()` adds up the `True` of each column.'
			}
		],
		why: {
			fr: '`isna()` produit un masque booléen, `sum()` compte les True par colonne.',
			en: '`isna()` produces a boolean mask, `sum()` counts the True per column.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Filtrer un intervalle', en: 'Filter a range' },
		signature: 'def mild(df, lo, hi):',
		prompt: {
			fr: 'Renvoie les lignes dont la température est dans [lo, hi].',
			en: 'Return the rows whose temperature is within [lo, hi].'
		},
		examples: [
			[
				"mild(df, 10, 20).to_dict('records')",
				"[{'station': 'A', 'month': 1, 'temp': 10.0}, {'station': 'A', 'month': 2, 'temp': 20.0}]"
			],
			["mild(df, 20, 10).to_dict('records')", '[]']
		],
		setup,
		solution: 'return df[df["temp"].between(lo, hi)]',
		hints: [
			{
				fr: 'Les deux bornes sont incluses, et le masque reste aligné sur les lignes du DataFrame.',
				en: "Both bounds are inclusive, and the mask stays aligned with the DataFrame's rows."
			},
			{
				fr: '`Series.between(lo, hi)` fabrique le masque, que `df[...]` applique ensuite.',
				en: '`Series.between(lo, hi)` builds the mask, which `df[...]` then applies.'
			}
		],
		why: {
			fr: '`between` est inclusif des deux bornes et se combine avec un masque.',
			en: '`between` is inclusive of both bounds and combines with a mask.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Ajouter une colonne calculée', en: 'Add a computed column' },
		signature: 'def add_fahrenheit(df):',
		prompt: {
			fr: 'Renvoie df avec une colonne temp_f convertie depuis temp (en °C).',
			en: 'Return df with a temp_f column converted from temp (in °C).'
		},
		examples: [
			[
				"add_fahrenheit(df).to_dict('records')",
				"[{'station': 'A', 'month': 1, 'temp': 10.0, 'temp_f': 50.0}, {'station': 'A', 'month': 2, 'temp': 20.0, 'temp_f': 68.0}, {'station': 'B', 'month': 1, 'temp': 30.0, 'temp_f': 86.0}, {'station': 'B', 'month': 2, 'temp': 40.0, 'temp_f': 104.0}]"
			],
			[
				'add_fahrenheit(pd.DataFrame({"temp": [0]})).to_dict(\'records\')',
				"[{'temp': 0, 'temp_f': 32.0}]"
			]
		],
		setup,
		solution: 'df["temp_f"] = df["temp"] * 9 / 5 + 32\nreturn df',
		hints: [
			{
				fr: "Une colonne neuve s'ajoute par affectation, et le calcul vise la colonne entière, jamais une ligne.",
				en: 'A new column is added by assignment, and the computation targets the whole column, never one row.'
			},
			{
				fr: 'Affecte à `df["temp_f"]` une expression vectorisée sur `df["temp"]`, sans boucle.',
				en: 'Assign to `df["temp_f"]` a vectorized expression on `df["temp"]`, with no loop.'
			}
		],
		why: {
			fr: "L'affectation crée la colonne ; les opérations pandas sont vectorisées.",
			en: 'The assignment creates the column; pandas operations are vectorized.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Tri multi-critères', en: 'Multi-key sort' },
		signature: 'def sort_stations(df):',
		prompt: {
			fr: 'Trie par station croissante, puis température décroissante.',
			en: 'Sort by station ascending, then temperature descending.'
		},
		examples: [
			[
				"sort_stations(df).to_dict('records')",
				"[{'station': 'A', 'month': 2, 'temp': 20.0}, {'station': 'A', 'month': 1, 'temp': 10.0}, {'station': 'B', 'month': 2, 'temp': 40.0}, {'station': 'B', 'month': 1, 'temp': 30.0}]"
			],
			['sort_stations(pd.DataFrame({"station": [], "temp": []})).to_dict(\'records\')', '[]']
		],
		setup,
		solution: 'return df.sort_values(["station", "temp"], ascending=[True, False])',
		hints: [
			{
				fr: 'Deux critères et deux sens opposés : un seul tri, mais un ordre par colonne.',
				en: 'Two keys and two opposite directions: one sort, but one order per column.'
			},
			{
				fr: '`sort_values` prend la liste des colonnes, et `ascending` une liste de même longueur.',
				en: '`sort_values` takes the list of columns, and `ascending` a list of the same length.'
			}
		],
		why: {
			fr: '`sort_values` accepte plusieurs colonnes et un ordre par colonne.',
			en: '`sort_values` accepts several columns and one order per column.'
		}
	}),
	d({
		level: 'moyen',
		title: { fr: 'Lire un CSV météo', en: 'Read a weather CSV' },
		signature: 'def load(path):',
		prompt: {
			fr: 'Lit un CSV, analyse la colonne date et traite "-" comme valeur manquante.',
			en: 'Read a CSV, parse the date column and treat "-" as a missing value.'
		},
		examples: [
			['load("obs.csv")["date"].dt.year.tolist()', '[2024, 2024]'],
			['load("vide.csv").shape', '(0, 3)']
		],
		setup: csvSetup,
		solution: 'return pd.read_csv(path, parse_dates=["date"], na_values=["-"])',
		hints: [
			{
				fr: 'Tout se règle à la lecture : convertir après coup coûte une passe de plus, et les `-` fausseraient les calculs.',
				en: 'Everything is settled at read time: converting afterwards costs another pass, and the `-` would skew the maths.'
			},
			{
				fr: '`pd.read_csv` prend `parse_dates` pour la colonne `date` et `na_values` pour la sentinelle.',
				en: '`pd.read_csv` takes `parse_dates` for the `date` column and `na_values` for the sentinel.'
			}
		],
		why: {
			fr: '`parse_dates` convertit à la lecture, `na_values` évite les sentinelles dans les calculs.',
			en: '`parse_dates` converts at read time, `na_values` keeps sentinels out of the computations.'
		}
	}),
	d({
		level: 'difficile',
		title: { fr: 'Tableau croisé', en: 'Pivot table' },
		signature: 'def monthly(df):',
		prompt: {
			fr: 'Moyenne de temp par station (lignes) et par mois (colonnes).',
			en: 'Mean temp per station (rows) and per month (columns).'
		},
		examples: [
			['monthly(df).to_dict()', "{1: {'A': 10.0, 'B': 30.0}, 2: {'A': 20.0, 'B': 40.0}}"],
			['monthly(pd.DataFrame({"station": [], "month": [], "temp": []})).to_dict()', '{}']
		],
		setup,
		solution:
			'return df.pivot_table(index="station", columns="month", values="temp", aggfunc="mean")',
		hints: [
			{
				fr: 'Une station par ligne, un mois par colonne, une moyenne par case : la grille se remplit par agrégation.',
				en: 'One station per row, one month per column, one mean per cell: aggregation fills the grid.'
			},
			{
				fr: '`pivot_table` avec `index`, `columns`, `values` et `aggfunc`, pas `pivot`.',
				en: '`pivot_table` with `index`, `columns`, `values` and `aggfunc`, not `pivot`.'
			}
		],
		why: {
			fr: '`pivot_table` agrège en cas de doublons, contrairement à `pivot` qui exige des clés uniques.',
			en: '`pivot_table` aggregates when keys are duplicated, unlike `pivot`, which requires unique keys.'
		}
	})
];
