import { d } from './helpers.ts';

export const drills = [
	d(
		'facile',
		{ fr: 'Top n par une colonne', en: 'Top n by a column' },
		'def hottest(df, n):',
		{ fr: 'Renvoie les n lignes de température maximale.', en: 'Return the n rows with the highest temperature.' },
		[
			['hottest(df, 3)', 'DataFrame trié, 3 lignes'],
			['hottest(df, 0)', 'DataFrame vide']
		],
		['return', 'df.nlargest(', 'n,', '"temp"', ')'],
		['df.sort_values("temp")[:n]', 'df.max("temp")', 'df.head(n)'],
		{ fr: '`nlargest` évite de trier tout le DataFrame quand n est petit.', en: '`nlargest` avoids sorting the whole DataFrame when n is small.' },
		'return df.nlargest(n, "temp")'
	),
	d(
		'facile',
		{ fr: 'Moyenne par station', en: 'Mean per station' },
		'def mean_temp(df):',
		{ fr: 'Renvoie la température moyenne par station.', en: 'Return the mean temperature per station.' },
		[
			['mean_temp(df)', 'Series indexée par station'],
			['mean_temp(pd.DataFrame({"station": [], "temp": []}))', 'Series vide']
		],
		['return', 'df.groupby("station")', '[', '"temp"', ']', '.mean()'],
		['df.mean("station")', 'df.groupby("temp").mean()', 'df["temp"].mean()'],
		{ fr: '`groupby(clé)[colonne].mean()` réduit chaque groupe à une valeur.', en: '`groupby(key)[column].mean()` reduces each group to a single value.' },
		'return df.groupby("station")["temp"].mean()'
	),
	d(
		'facile',
		{ fr: 'Compter les manquants', en: 'Count missing values' },
		'def missing(df):',
		{ fr: 'Renvoie le nombre de valeurs manquantes par colonne.', en: 'Return the number of missing values per column.' },
		[
			['missing(df)', 'Series : une valeur par colonne'],
			['missing(pd.DataFrame({"a": [1]}))', "a    0"]
		],
		['return', 'df.isna()', '.sum()'],
		['df.isnull', 'df.dropna()', 'df.count()'],
		{ fr: '`isna()` produit un masque booléen, `sum()` compte les True par colonne.', en: '`isna()` produces a boolean mask, `sum()` counts the True per column.' },
		'return df.isna().sum()'
	),
	d(
		'moyen',
		{ fr: 'Filtrer un intervalle', en: 'Filter a range' },
		'def mild(df, lo, hi):',
		{ fr: 'Renvoie les lignes dont la température est dans [lo, hi].', en: 'Return the rows whose temperature is within [lo, hi].' },
		[
			['mild(df, 10, 20)', 'DataFrame filtré'],
			['mild(df, 20, 10)', 'DataFrame vide']
		],
		['return', 'df[', 'df["temp"]', '.between(', 'lo,', 'hi', ')]'],
		['df.query("lo < temp < hi")', 'df.between(lo, hi)', 'df[df["temp"] > lo]'],
		{ fr: '`between` est inclusif des deux bornes et se combine avec un masque.', en: '`between` is inclusive of both bounds and combines with a mask.' },
		'return df[df["temp"].between(lo, hi)]'
	),
	d(
		'moyen',
		{ fr: 'Ajouter une colonne calculée', en: 'Add a computed column' },
		'def add_fahrenheit(df):',
		{ fr: 'Renvoie df avec une colonne temp_f convertie depuis temp (en °C).', en: 'Return df with a temp_f column converted from temp (in °C).' },
		[
			['add_fahrenheit(df)', 'DataFrame avec temp_f'],
			['add_fahrenheit(pd.DataFrame({"temp": [0]}))', 'temp_f = 32.0']
		],
		['df["temp_f"]', '=', 'df["temp"] * 9 / 5 + 32', '\n', 'return', 'df'],
		['df.temp_f = df.temp * 2', 'df["temp_f"] = df["temp"] + 32', 'df.assign(temp_f=32)'],
		{ fr: 'L\'affectation crée la colonne ; les opérations pandas sont vectorisées.', en: 'The assignment creates the column; pandas operations are vectorized.' },
		'df["temp_f"] = df["temp"] * 9 / 5 + 32\nreturn df'
	),
	d(
		'moyen',
		{ fr: 'Tri multi-critères', en: 'Multi-key sort' },
		'def sort_stations(df):',
		{ fr: 'Trie par station croissante, puis température décroissante.', en: 'Sort by station ascending, then temperature descending.' },
		[
			['sort_stations(df)', 'DataFrame trié'],
			['sort_stations(pd.DataFrame({"station": [], "temp": []}))', 'DataFrame vide']
		],
		['return', 'df.sort_values(', '["station", "temp"],', 'ascending=[True, False]', ')'],
		['df.sort_values("station", "temp")', 'df.sort_index()', 'df.sort_values("station")'],
		{ fr: '`sort_values` accepte plusieurs colonnes et un ordre par colonne.', en: '`sort_values` accepts several columns and one order per column.' },
		'return df.sort_values(["station", "temp"], ascending=[True, False])'
	),
	d(
		'moyen',
		{ fr: 'Lire un CSV météo', en: 'Read a weather CSV' },
		'def load(path):',
		{ fr: 'Lit un CSV, analyse la colonne date et traite "-" comme valeur manquante.', en: 'Read a CSV, parse the date column and treat "-" as a missing value.' },
		[
			['load("obs.csv")', 'DataFrame avec date en datetime'],
			['load("vide.csv")', 'DataFrame vide']
		],
		['return', 'pd.read_csv(', 'path,', 'parse_dates=["date"],', 'na_values=["-"]', ')'],
		['pd.read_csv(path, date=True)', 'pd.read_csv(path, nan="-")', 'pd.load_csv(path)'],
		{ fr: '`parse_dates` convertit à la lecture, `na_values` évite les sentinelles dans les calculs.', en: '`parse_dates` converts at read time, `na_values` keeps sentinels out of the computations.' },
		'return pd.read_csv(path, parse_dates=["date"], na_values=["-"])'
	),
	d(
		'difficile',
		{ fr: 'Tableau croisé', en: 'Pivot table' },
		'def monthly(df):',
		{ fr: 'Moyenne de temp par station (lignes) et par mois (colonnes).', en: 'Mean temp per station (rows) and per month (columns).' },
		[
			['monthly(df)', 'DataFrame station × mois'],
			['monthly(pd.DataFrame({"station": [], "month": [], "temp": []}))', 'DataFrame vide']
		],
		['return', 'df.pivot_table(', 'index="station",', 'columns="month",', 'values="temp",', 'aggfunc="mean"', ')'],
		['df.pivot("station", "month")', 'df.groupby(["station", "month"]).sum()', 'df.crosstab("station")'],
		{ fr: '`pivot_table` agrège en cas de doublons, contrairement à `pivot` qui exige des clés uniques.', en: '`pivot_table` aggregates when keys are duplicated, unlike `pivot`, which requires unique keys.' },
		'return df.pivot_table(index="station", columns="month", values="temp", aggfunc="mean")'
	)
];
