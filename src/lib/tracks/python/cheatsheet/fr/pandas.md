# pandas

`Series` (1-D étiquetée) et `DataFrame` (2-D étiqueté). La règle : **pas de
boucle ligne par ligne**, on décrit des opérations de colonne.

```python
import pandas as pd
```

## Créer et inspecter

```python
pd.Series([1, 2, 3], index=["a", "b", "c"])
pd.DataFrame({"temp": [1.0, 2.5], "station": ["Paris", "Brest"]})

df.shape        # (lignes, colonnes)
df.head()       # 5 premières lignes
df.tail(3)
df.columns      # Index des noms
df.index        # Index des lignes
df.dtypes       # type par colonne
df.info()       # résumé + mémoire
df.describe()   # stats numériques
df.to_numpy()   # ndarray
df.values       # idem (plus ancien)
```

| Type | Sens |
|---|---|
| `int64` / `float64` | numériques |
| `object` | chaînes ou objets Python (lent) |
| `str` (pandas 2) | chaînes Arrow, plus efficace |
| `bool` | booléens |
| `datetime64[ns]` | dates |
| `category` | catégories, très économe |
| `Int64` | entier nullable |

## Sélectionner

```python
df["temp"]          # Series
df[["temp"]]        # DataFrame (liste de colonnes)
df[["temp", "rain"]]

df.loc[label]              # par étiquette
df.loc[label, "temp"]      # ligne + colonne
df.loc[mask, ["a", "b"]]
df.iloc[0]                 # par position
df.iloc[0, 1]
df.iloc[0:3, :2]
df.at[0, "temp"]           # scalaire par étiquette (rapide)
df.iat[0, 1]               # scalaire par position (rapide)
```

| | `loc` | `iloc` |
|---|---|---|
| base | étiquettes | positions |
| tranche | **inclusive** | fin exclue |
| index non entier | OK | seules les positions |
| `df.loc[0:2]` | 3 lignes | `df.iloc[0:2]` : 2 lignes |

## Filtrer

```python
df[df["temp"] > 30]
df[df["temp"].between(10, 20)]           # bornes incluses
df[df["station"].isin(["Paris"])]
df[(df["temp"] > 20) & (df["rain"] == 0)]   # & | ~, parenthèses obligatoires
df.query("temp > 20 and rain == 0")
df.nlargest(3, "temp")
df.head(3)
```

`and`/`or`/`not` de Python ne fonctionnent pas sur des Series : utiliser
`&`, `|`, `~` avec des parenthèses autour de chaque condition.

## Modifier

```python
df["temp_f"] = df["temp"] * 9 / 5 + 32
df["flag"] = df["rain"] > 0
df.loc[df["temp"] > 30, "flag"] = "chaud"
df = df.assign(temp_f=df["temp"] * 9 / 5 + 32)
df.insert(0, "id", range(len(df)))
df.rename(columns={"t": "temp"}, inplace=True)
df.drop(columns=["flag"], inplace=True)
serie = df.pop("flag")          # retire ET renvoie la colonne
```

### Chained assignment

```python
df[df["temp"] > 30]["flag"] = "chaud"   # peut ne rien modifier
df.loc[df["temp"] > 30, "flag"] = "chaud"   # correct
```

Le premier crée une copie intermédiaire (`SettingWithCopyWarning`). Une seule
indexation `loc[lignes, colonnes]` pour écrire.

La plupart des méthodes renvoient une copie ; `inplace=True` modifie l'objet
et renvoie `None`. `rename` et `drop` sont les seules qui acceptent souvent
`inplace` sans ambiguïté.

## Trier

```python
df.sort_values("temp")
df.sort_values("temp", ascending=False)
df.sort_values(["station", "temp"], ascending=[True, False])
df.sort_index()
df["temp"].rank()
```

## Grouper

```python
df.groupby("station")["temp"].mean()
df.groupby("station").agg({"temp": "max", "rain": "sum"})
df.groupby("station").agg(["mean", "max"])
df.groupby("station").size()          # lignes par groupe, NaN compris
df.groupby("station").count()         # valeurs non nulles par colonne
df.groupby("station")["temp"].transform("mean")   # diffuse sur chaque ligne
df.groupby("station").apply(fn)       # lent, à éviter si possible
```

| Méthode | Résultat |
|---|---|
| `agg` / `aggregate` | une ligne par groupe |
| `transform` | même taille que `df` |
| `size` | nombre de lignes |
| `count` | valeurs non nulles |
| `mean`, `sum`, `min`, `max`, `std` | agrégats |

`groupby` ignore les clés NaN par défaut (`dropna=True`). Pour les garder :
`groupby(..., dropna=False)`. Ajouter `.reset_index()` pour repasser en
colonnes.

## Joindre

```python
df.merge(other, on="station", how="left")
df.merge(other, left_on="station", right_on="id", how="inner")
df.merge(other, on=["station", "date"])
df.join(other, on="station")       # raccourci par index
pd.concat([df1, df2], axis=0)      # empiler des lignes
pd.concat([df1, df2], axis=1)      # ajouter des colonnes
```

| `how` | Résultat |
|---|---|
| `inner` | intersection (défaut) |
| `left` | toutes les clés de gauche |
| `right` | toutes les clés de droite |
| `outer` | union |

`merge` est un join SQL. Les clés non appariées donnent `NaN`. Les colonnes de
même nom non-clés sont suffixées `_x` / `_y` (option `suffixes=`).

## Valeurs manquantes

```python
df.isna()                 # masque booléen
df.isna().sum()           # par colonne
df["temp"].isna().any()
df.fillna(0)
df.fillna({"temp": 0, "rain": -1})
df.dropna()               # toute ligne avec un NaN
df.dropna(subset=["temp"])  # seulement sur cette colonne
df.dropna(how="all")
df["temp"].interpolate()
```

`NaN` (float) et `None` (objet) sont détectés par `pd.isna`. `NaN` n'est jamais
égal à lui-même : `df[df["temp"] == np.nan]` est vide, utiliser `isna()`.

`astype(int)` sur une colonne contenant `NaN` lève `ValueError` : `fillna`
d'abord, ou utiliser `Int64`.

## Dates

```python
pd.to_datetime(df["date"])
pd.to_datetime(df["date"], format="%d/%m/%Y", errors="coerce")
df["date"] = pd.to_datetime(df["date"])
df["date"].dt.year
df["date"].dt.month
df["date"].dt.day_name()
df["date"].dt.dayofweek        # lundi = 0
df.set_index("date").resample("D")["temp"].mean()
df["temp"].rolling(7).mean()
df["temp"].shift(1)            # décalage
df["temp"].diff()              # différence avec la ligne précédente
```

`errors="coerce"` transforme les dates invalides en `NaT` (l'équivalent de NaN
pour les dates) au lieu de lever.

## Chaînes

```python
df["station"].str.upper()
df["station"].str.contains("PARIS", case=False, na=False)
df["station"].str.startswith("P")
df["station"].str.len()
df["station"].str.split("-", expand=True)[0]
df["date"].str[:4]
```

`.str` est vectorisé ; `na=False` évite les erreurs sur les NaN. Sans `.str`,
une opération comme `df["s"] + "x"` propage aussi les NaN.

## Pivot et reshape

```python
df.pivot_table(index="station", columns="month", values="temp", aggfunc="mean")
df.pivot(index="date", columns="station", values="temp")   # clés uniques exigées
df.melt(id_vars="station", var_name="mois", value_name="temp")
df.stack() / df.unstack()
```

`pivot_table` agrège les doublons ; `pivot` lève une erreur s'il y en a.

## Lire et écrire

```python
pd.read_csv(path, sep=";", encoding="utf-8", parse_dates=["date"], na_values=["-"])
pd.read_csv(path, usecols=["date", "temp"])
pd.read_csv(path, nrows=1000)
pd.read_parquet(path)
pd.read_excel(path, sheet_name=0)

df.to_csv(path, index=False, encoding="utf-8")
df.to_parquet(path)
df.to_dict(orient="records")
```

| Option | Effet |
|---|---|
| `sep` | séparateur (`;`, `\t`) |
| `parse_dates` | convertit à la lecture |
| `na_values` | sentinelles à convertir en NaN |
| `usecols` | ne charge que certaines colonnes |
| `dtype` | force le type (évite la détection) |
| `nrows` | échantillon |
| `index=False` | n'écrit pas l'index |

## Performance

- Préférer les opérations vectorisées à `apply` ligne par ligne.
- `category` pour les colonnes à faible cardinalité (stations, codes).
- `float32` / `int32` quand la précision le permet.
- `usecols` et `dtype` à la lecture d'un gros CSV.
- `pd.read_parquet` plutôt que CSV pour les gros volumes.
- `query` / `eval` pour les expressions longues.
- Éviter de copier : `inplace` ou réaffectation, mais rester lisible.

## Pièges

| Piège | Réflexe |
|---|---|
| `loc` inclusif, `iloc` exclusif | vérifier les bornes |
| `df[df.a > 1]["b"] = 0` | `df.loc[mask, "b"] = 0` |
| `and`/`or` sur des Series | `&` / `|` + parenthèses |
| `NaN` non égal à lui-même | `isna()`, `fillna`, `dropna` |
| `astype(int)` avec NaN | `fillna` ou `Int64` |
| `groupby` ignore les NaN | `dropna=False` |
| `pivot` avec doublons | `pivot_table` |
| index dupliqué au `to_csv` | `index=False` |
| `apply` lent | vectoriser |
| `SettingWithCopyWarning` | une seule indexation `loc` |
