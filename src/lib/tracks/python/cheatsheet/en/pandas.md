# pandas

`Series` (labelled 1-D) and `DataFrame` (labelled 2-D). The rule: **no
row-by-row loop**, describe column operations instead.

```python
import pandas as pd
```

## Creating and inspecting

```python
pd.Series([1, 2, 3], index=["a", "b", "c"])
pd.DataFrame({"temp": [1.0, 2.5], "station": ["Paris", "Brest"]})

df.shape        # (rows, columns)
df.head()       # first 5 rows
df.tail(3)
df.columns      # Index of the names
df.index        # Index of the rows
df.dtypes       # type per column
df.info()       # summary + memory
df.describe()   # numeric stats
df.to_numpy()   # ndarray
df.values       # same (older)
```

| Type | Meaning |
|---|---|
| `int64` / `float64` | numeric |
| `object` | strings or Python objects (slow) |
| `str` (pandas 2) | Arrow strings, more efficient |
| `bool` | booleans |
| `datetime64[ns]` | dates |
| `category` | categories, very memory-efficient |
| `Int64` | nullable integer |

## Selecting

```python
df["temp"]          # Series
df[["temp"]]        # DataFrame (list of columns)
df[["temp", "rain"]]

df.loc[label]              # by label
df.loc[label, "temp"]      # row + column
df.loc[mask, ["a", "b"]]
df.iloc[0]                 # by position
df.iloc[0, 1]
df.iloc[0:3, :2]
df.at[0, "temp"]           # scalar by label (fast)
df.iat[0, 1]               # scalar by position (fast)
```

| | `loc` | `iloc` |
|---|---|---|
| base | labels | positions |
| slice | **inclusive** | end excluded |
| non-integer index | OK | positions only |
| `df.loc[0:2]` | 3 rows | `df.iloc[0:2]`: 2 rows |

## Filtering

```python
df[df["temp"] > 30]
df[df["temp"].between(10, 20)]           # bounds included
df[df["station"].isin(["Paris"])]
df[(df["temp"] > 20) & (df["rain"] == 0)]   # & | ~, parentheses required
df.query("temp > 20 and rain == 0")
df.nlargest(3, "temp")
df.head(3)
```

Python's `and`/`or`/`not` do not work on Series: use `&`, `|`, `~` with
parentheses around each condition.

## Modifying

```python
df["temp_f"] = df["temp"] * 9 / 5 + 32
df["flag"] = df["rain"] > 0
df.loc[df["temp"] > 30, "flag"] = "chaud"
df = df.assign(temp_f=df["temp"] * 9 / 5 + 32)
df.insert(0, "id", range(len(df)))
df.rename(columns={"t": "temp"}, inplace=True)
df.drop(columns=["flag"], inplace=True)
serie = df.pop("flag")          # removes AND returns the column
```

### Chained assignment

```python
df[df["temp"] > 30]["flag"] = "chaud"   # may modify nothing
df.loc[df["temp"] > 30, "flag"] = "chaud"   # correct
```

The first one creates an intermediate copy (`SettingWithCopyWarning`). Use a
single `loc[rows, columns]` indexing to write.

Most methods return a copy; `inplace=True` modifies the object and returns
`None`. `rename` and `drop` are the only ones that often accept `inplace`
without ambiguity.

## Sorting

```python
df.sort_values("temp")
df.sort_values("temp", ascending=False)
df.sort_values(["station", "temp"], ascending=[True, False])
df.sort_index()
df["temp"].rank()
```

## Grouping

```python
df.groupby("station")["temp"].mean()
df.groupby("station").agg({"temp": "max", "rain": "sum"})
df.groupby("station").agg(["mean", "max"])
df.groupby("station").size()          # rows per group, NaN included
df.groupby("station").count()         # non-null values per column
df.groupby("station")["temp"].transform("mean")   # broadcasts to every row
df.groupby("station").apply(fn)       # slow, avoid when possible
```

| Method | Result |
|---|---|
| `agg` / `aggregate` | one row per group |
| `transform` | same size as `df` |
| `size` | number of rows |
| `count` | non-null values |
| `mean`, `sum`, `min`, `max`, `std` | aggregates |

`groupby` drops NaN keys by default (`dropna=True`). To keep them:
`groupby(..., dropna=False)`. Add `.reset_index()` to turn the keys back into
columns.

## Joining

```python
df.merge(other, on="station", how="left")
df.merge(other, left_on="station", right_on="id", how="inner")
df.merge(other, on=["station", "date"])
df.join(other, on="station")       # shortcut through the index
pd.concat([df1, df2], axis=0)      # stack rows
pd.concat([df1, df2], axis=1)      # add columns
```

| `how` | Result |
|---|---|
| `inner` | intersection (default) |
| `left` | all left keys |
| `right` | all right keys |
| `outer` | union |

`merge` is an SQL join. Unmatched keys give `NaN`. Non-key columns with the
same name get the `_x` / `_y` suffix (`suffixes=` option).

## Missing values

```python
df.isna()                 # boolean mask
df.isna().sum()           # per column
df["temp"].isna().any()
df.fillna(0)
df.fillna({"temp": 0, "rain": -1})
df.dropna()               # any row with a NaN
df.dropna(subset=["temp"])  # on this column only
df.dropna(how="all")
df["temp"].interpolate()
```

`NaN` (float) and `None` (object) are both detected by `pd.isna`. `NaN` is
never equal to itself: `df[df["temp"] == np.nan]` is empty, use `isna()`.

`astype(int)` on a column containing `NaN` raises `ValueError`: `fillna` first,
or use `Int64`.

## Dates

```python
pd.to_datetime(df["date"])
pd.to_datetime(df["date"], format="%d/%m/%Y", errors="coerce")
df["date"] = pd.to_datetime(df["date"])
df["date"].dt.year
df["date"].dt.month
df["date"].dt.day_name()
df["date"].dt.dayofweek        # Monday = 0
df.set_index("date").resample("D")["temp"].mean()
df["temp"].rolling(7).mean()
df["temp"].shift(1)            # offset
df["temp"].diff()              # difference with the previous row
```

`errors="coerce"` turns invalid dates into `NaT` (the NaN equivalent for
dates) instead of raising.

## Strings

```python
df["station"].str.upper()
df["station"].str.contains("PARIS", case=False, na=False)
df["station"].str.startswith("P")
df["station"].str.len()
df["station"].str.split("-", expand=True)[0]
df["date"].str[:4]
```

`.str` is vectorized; `na=False` avoids errors on NaN. Without `.str`, an
operation like `df["s"] + "x"` propagates NaN too.

## Pivot and reshape

```python
df.pivot_table(index="station", columns="month", values="temp", aggfunc="mean")
df.pivot(index="date", columns="station", values="temp")   # unique keys required
df.melt(id_vars="station", var_name="mois", value_name="temp")
df.stack() / df.unstack()
```

`pivot_table` aggregates duplicates; `pivot` raises an error if there are any.

## Reading and writing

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

| Option | Effect |
|---|---|
| `sep` | separator (`;`, `\t`) |
| `parse_dates` | converts on read |
| `na_values` | sentinels to convert to NaN |
| `usecols` | loads only some columns |
| `dtype` | forces the type (skips inference) |
| `nrows` | sample |
| `index=False` | does not write the index |

## Performance

- Prefer vectorized operations to row-by-row `apply`.
- `category` for low-cardinality columns (stations, codes).
- `float32` / `int32` when precision allows it.
- `usecols` and `dtype` when reading a large CSV.
- `pd.read_parquet` rather than CSV for large volumes.
- `query` / `eval` for long expressions.
- Avoid copying: `inplace` or reassignment, but stay readable.

## Pitfalls

| Pitfall | Fix |
|---|---|
| `loc` inclusive, `iloc` exclusive | check the bounds |
| `df[df.a > 1]["b"] = 0` | `df.loc[mask, "b"] = 0` |
| `and`/`or` on Series | `&` / `|` + parentheses |
| `NaN` not equal to itself | `isna()`, `fillna`, `dropna` |
| `astype(int)` with NaN | `fillna` or `Int64` |
| `groupby` drops NaN | `dropna=False` |
| `pivot` with duplicates | `pivot_table` |
| duplicated index in `to_csv` | `index=False` |
| slow `apply` | vectorize |
| `SettingWithCopyWarning` | a single `loc` indexing |
