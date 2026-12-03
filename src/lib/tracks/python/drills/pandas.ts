import { d } from './helpers.ts';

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
			['hottest(df, 3)', 'DataFrame trié, 3 lignes'],
			['hottest(df, 0)', 'DataFrame vide']
		],
		solution: 'return df.nlargest(n, "temp")',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['mean_temp(df)', 'Series indexée par station'],
			['mean_temp(pd.DataFrame({"station": [], "temp": []}))', 'Series vide']
		],
		solution: 'return df.groupby("station")["temp"].mean()',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['missing(df)', 'Series : une valeur par colonne'],
			['missing(pd.DataFrame({"a": [1]}))', 'a    0']
		],
		solution: 'return df.isna().sum()',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['mild(df, 10, 20)', 'DataFrame filtré'],
			['mild(df, 20, 10)', 'DataFrame vide']
		],
		solution: 'return df[df["temp"].between(lo, hi)]',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['add_fahrenheit(df)', 'DataFrame avec temp_f'],
			['add_fahrenheit(pd.DataFrame({"temp": [0]}))', 'temp_f = 32.0']
		],
		solution: 'df["temp_f"] = df["temp"] * 9 / 5 + 32\nreturn df',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['sort_stations(df)', 'DataFrame trié'],
			['sort_stations(pd.DataFrame({"station": [], "temp": []}))', 'DataFrame vide']
		],
		solution: 'return df.sort_values(["station", "temp"], ascending=[True, False])',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['load("obs.csv")', 'DataFrame avec date en datetime'],
			['load("vide.csv")', 'DataFrame vide']
		],
		solution: 'return pd.read_csv(path, parse_dates=["date"], na_values=["-"])',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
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
			['monthly(df)', 'DataFrame station × mois'],
			['monthly(pd.DataFrame({"station": [], "month": [], "temp": []}))', 'DataFrame vide']
		],
		solution:
			'return df.pivot_table(index="station", columns="month", values="temp", aggfunc="mean")',
		hints: [
			{ fr: '', en: '' },
			{ fr: '', en: '' }
		],
		why: {
			fr: '`pivot_table` agrège en cas de doublons, contrairement à `pivot` qui exige des clés uniques.',
			en: '`pivot_table` aggregates when keys are duplicated, unlike `pivot`, which requires unique keys.'
		}
	})
];
