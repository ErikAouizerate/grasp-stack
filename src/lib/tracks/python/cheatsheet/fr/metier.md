# Métier : climat, formats, carto

Le vocabulaire compte autant que le code : sur un référentiel climatologique,
confondre *normale* et *moyenne*, *analyse* et *prévision*, *station* et *point
de grille* se voit tout de suite.

## Objets de données

| Terme | Définition | À savoir dire |
|---|---|---|
| **Station** / poste | lieu d'où provient une observation, identifié par un code (WIGOS ou interne) | une entité avec position, altitude, période d'activité, changements de matériel |
| **Paramètre** | ce qui est mesuré : température, pluie, vent, humidité, pression, rayonnement | toujours avec une **unité** et une **hauteur** (T à 2 m, vent à 10 m) |
| **Observation** | valeur d'un paramètre, pour une station, à un instant | porte aussi un **code qualité** et l'heure réelle |
| **Série temporelle** | suite ordonnée de valeurs d'un paramètre, à pas régulier | l'objet d'API le plus fréquent : `(station, paramètre, période)` |
| **Chronique** | série longue, avec l'idée d'homogénéité | « chronique de température » |
| **Pas de temps** | intervalle entre deux valeurs : 6 min, horaire, journalier | dire « pas horaire », pas « échantillonnage » |
| **Agrégat** | valeur calculée sur une fenêtre : cumul, moyenne, min/max | préciser la fenêtre et la règle de complétude (≥ 20 h sur 24) |
| **Valeur manquante** | absence de mesure, sentinelle `-999` ou `NaN` | `-999` est une **donnée** : la convertir explicitement |
| **Code qualité** | brut, validé, douteux, estimé, faux | ne jamais moyenner sans filtrer |
| **Normale** | moyenne sur 30 ans, référence OMM **1991-2020** | ce n'est pas la moyenne de tout l'historique |
| **Anomalie** | écart à la normale | « +2,3 °C par rapport à la normale 1991-2020 » |
| **Réanalyse** | historique reconstruit avec un modèle figé (ERA5) | données longues et homogènes sur grille |
| **Analyse** | état de l'atmosphère estimé à un instant | à ne pas confondre avec **prévision** |
| **Run** / **échéance** | lancement (00/06/12/18 UTC) / délai (+6 h, +48 h) | « le run de 12 UTC, échéance 24 h » |
| **Ensemble** / membres | runs perturbés donnant une distribution | on en déduit des probabilités |
| **Grille** / point de grille | découpage spatial régulier ; résolution = taille de maille | un point de grille n'est pas une station |
| **Champ** | grandeur définie en tout point : `temp(time, lat, lon)` | l'objet xarray, par opposition à la série pandas |
| **Épisode** | suite de jours dépassant un seuil, ou cumul remarquable | se définit par **un seuil + une durée** |
| **Percentile** | valeur seuil d'une distribution de référence | qualifie un extrême sans seuil arbitraire |
| **DJU** | cumul d'écarts à 18 °C, chauffage/clim | « DJU base 18 » |
| **ETP** | évapotranspiration potentielle (Penman-Monteith) | en mm, comme la pluie |
| **Homogénéisation** | correction des ruptures d'une série | brut ≠ homogénéisé |
| **Comblement** | estimation des manquants (régression, krigeage) | distinguer mesuré et estimé |

## Grandeurs et unités

| Grandeur | Notation | Unité | Remarque |
|---|---|---|---|
| Température | `T`, `T2m` | °C | Tmin/Tmax journalières sur 24 h |
| Précipitations | `RR` | mm (1 mm = 1 L/m²) | cumul, jamais une moyenne |
| Vent moyen | `FF`, `WS10m` | m/s ou km/h | + direction en degrés (0 = nord) |
| Rafale | `FX` | m/s | max sur une fenêtre (10 min) |
| Humidité relative | `U`, `RH` | % | dépend de T, ne pas moyenner naïvement |
| Pression | `P`, `MSL` | hPa | ramenée au niveau de la mer |
| Rayonnement | `G`, `SSRD` | W/m², J/m² | base des bilans énergétiques |
| Nébulosité | `N` | octas (0-8) | grandeur discrète |
| Hauteur de neige | `HNEIGE` | cm | 0 ou 6 UTC selon convention |
| Visibilité | `VV` | m ou km | seuils d'alerte routière |

## Formats

| Format | Rôle | Outils Python |
|---|---|---|
| **CSV / Parquet** | exports analytiques, échanges | `pandas`, `polars`, `pyarrow` |
| **netCDF + CF** | archives et climat sur grille, auto-descriptif | `netCDF4`, `h5netcdf`, `xarray` |
| **GRIB** | échange de **prévisions** (ARPEGE, AROME, IFS) | `eccodes`, `cfgrib`, `pygrib` |
| **BUFR** | **observations** OMM, très compact | `eccodes`, `meteosat` |
| **GeoJSON** | géométries pour les cartes web | `json`, `geopandas` |
| **Zarr** | stockage chunké sur cloud, lecture parallèle | `zarr`, `xarray` |

### netCDF

Un fichier netCDF décrit lui-même son contenu en trois blocs :

| Bloc | Contenu |
|---|---|
| **dimensions** | axes nommés et tailles : `time=3650`, `lat=721`, `lon=1440` ; une dimension peut être illimitée |
| **variables** | tableaux n-D typés indexés sur ces dimensions : `temp(time, lat, lon)` |
| **attributs** | métadonnées : `units`, `long_name`, `_FillValue`, `Conventions` |

Les **conventions CF** rendent tout ça interopérable : une variable `lat` avec
`units = "degrees_north"` est reconnue comme une latitude, et
`units = "days since 1950-01-01"` est décodé en dates par xarray.

netCDF-4 = HDF5 sous le capot : compression, chunking, groupes. Un `.nc` n'est
donc pas forcément lisible par tous les outils HDF5, et inversement.

```python
import xarray as xr

ds = xr.open_dataset("reanalyse.nc", chunks={"time": 365})
ds.temp.sel(time=slice("2024-01-01", "2024-12-31"), lat=48.8, lon=2.3,
            method="nearest").mean(dim="time")
ds.to_netcdf("moyenne.nc")
```

Outils en ligne de commande : `ncdump -h` (en-tête), `cdo` et `nco` (opérations
de masse).

### GRIB

Un fichier GRIB est une suite de **messages binaires** indépendants : en-tête
(paramètre, niveau, échéance, grille, date) + données compressées.

| | netCDF | GRIB |
|---|---|---|
| Usage | archives, climat, analyse | échange de prévisions |
| Structure | dimensions + variables + attributs | N messages indépendants |
| Métadonnées | riches, nommées, CF | en-tête codé, moins lisible |
| Accès aléatoire | facile (chunking) | difficile sans index |
| Écosystème | `netCDF4`, `h5netcdf`, xarray | `eccodes`, `cfgrib`, `pygrib`, iris |

```python
ds = xr.open_dataset("arome.grib", engine="cfgrib",
                     filter_by_keys={"shortName": "t2m"})
```

Une fois en xarray, la différence disparaît : on convertit souvent le GRIB en
netCDF ou Zarr pour l'analyse répétée (le décodage GRIB est coûteux).

### La chaîne type

```
observations station (CSV/SQL)  -> pandas ou polars -> agrégation, séries
sorties de modèle (GRIB)        -> xarray (cfgrib)  -> champs sur grille
réanalyses / climat (netCDF)    -> xarray (+ dask)  -> gros cubes, parallèle
                                -> numpy            -> calcul au cœur
```

## pandas, polars, numpy, xarray

| Bibliothèque | Dimensions | Rôle réel |
|---|---|---|
| `numpy` | n-D **non étiqueté** | moteur de calcul, les axes n'ont pas de nom |
| `pandas` | `Series` 1D, `DataFrame` **2D** | analyse tabulaire, index, groupby, merge |
| `polars` | 1D / **2D** | même périmètre que pandas, en plus rapide |
| `xarray` | `DataArray` **n-D étiqueté**, `Dataset` | champs physiques sur grille |

**polars n'est pas le « xarray rapide », c'est le « pandas rapide ».** Même
limite à 2 dimensions, mais : pas d'index, Arrow en mémoire, API d'expressions
(`df.filter(pl.col("t") > 30)`), `LazyFrame` (`scan_csv().collect()`) avec
streaming et multi-thread.

Un cube `temp(temps, lat, lon)` doit être aplati en 2D pour polars : on perd la
sémantique des axes. C'est le rôle de xarray, avec
`ds.to_dataframe()` puis `pl.from_pandas(...)` si besoin.

## Cartographie web

Le modèle OpenLayers : **une carte contient des couches, une couche lit une
source, une source produit des géométries qu'un style dessine.**

| Objet | Rôle |
|---|---|
| `Map` | conteneur : cible DOM, couches, interactions, contrôles |
| `View` | caméra : `center`, `zoom`, `projection`, `extent` |
| `Layer` | `TileLayer`, `ImageLayer`, `VectorLayer`, `VectorTileLayer`, `HeatmapLayer` |
| `Source` | `OSM`, `XYZ`, `TileWMS`, `ImageWMS`, `WMTS`, `VectorSource`, `Cluster` |
| `Feature` | géométrie + propriétés (`feature.get("temp")`) |
| `Style` | `Fill`, `Stroke`, `Circle`, `Icon`, `Text` ; peut être une fonction |
| `Overlay` | élément DOM ancré : c'est ainsi qu'on fait une popup |
| `Interaction` | `Draw`, `Modify`, `Select`, `Snap`, `Pointer` |
| `Projection` | `fromLonLat`, `transform`, `transformExtent` |

```js
import Map from 'ol/Map';
import View from 'ol/View';
import TileLayer from 'ol/layer/Tile';
import OSM from 'ol/source/OSM';
import { fromLonLat } from 'ol/proj';

const map = new Map({
  target: 'map',
  layers: [new TileLayer({ source: new OSM() })],
  view: new View({ center: fromLonLat([2.35, 48.85]), zoom: 8 }),
});
```

### Concepts transverses

| Terme | Définition |
|---|---|
| **CRS / EPSG** | `4326` lon/lat WGS84, `3857` Web Mercator (défaut OL, mètres), `2154` Lambert-93 |
| **Reprojection** | OL reprojette les rasters à la volée ; c'est son avantage face à Leaflet |
| **Tuiles** | XYZ (`z/x/y`), TMS (Y inversé), WMTS (`TileMatrixSet`) |
| **Vector tiles (MVT)** | géométries + attributs rendus côté client |
| **WMS / WMTS / WFS** | image à la demande / tuiles pré-calculées / objets vectoriels |
| **GetFeatureInfo** | valeur sous un pixel dans une couche WMS |
| **OGC API** | remplaçants REST : Tiles, Maps, Features, **EDR** |
| **EDR** | interroger un champ par `position`, `radius`, `area`, `cube`, `trajectory` |
| **Extent** | `[minX, minY, maxX, maxY]` dans le CRS de la vue |

### Concurrents

| Bibliothèque | Forces | Limites | Quand la choisir |
|---|---|---|---|
| **OpenLayers** | OGC natif, reprojection raster, CRS fins | verbeux, widgets à coder | SIG métier, flux WMS/WMTS → **cas météo** |
| **Leaflet** | simple, énorme écosystème | pas de rotation, pas de vector tiles natif | carte grand public simple |
| **MapLibre GL JS** | WebGL, vector tiles, rotation, BSD | demande des tuiles vectorielles, reprojection limitée | fonds vectoriels, budgets nuls |
| **Mapbox GL JS** | même base + services | licence propriétaire et facturation | déjà client Mapbox |
| **deck.gl** | millions de points, agrégations GPU | pas une carte complète | data-viz massive |
| **CesiumJS** | globe 3D, données datées | plus lourd | 3D, animation temporelle |
| **ArcGIS Maps SDK** | analyse géospatiale, widgets | licence Esri | entreprise déjà Esri |
| **Google Maps** | adresse/POI | facturation, pas d'auto-hébergement | grand public « adresse » |

### Performances

- peu de features → `VectorLayer` + Canvas ;
- des dizaines de milliers → `WebGLPointsLayer` ou `VectorTileLayer` ;
- `strategy: bbox` pour ne charger que l'emprise visible ;
- `Cluster` pour regrouper ;
- `Overlay` DOM pour les popups ;
- `hitTolerance` sur `forEachFeatureAtPixel`, et throttler `pointermove`.

### La phrase d'entretien

> « OpenLayers parce que le référentiel diffuse déjà des flux OGC (WMS/WMTS) et
> que la reprojection raster est native ; Leaflet pour une carte simple,
> MapLibre si les fonds sont vectoriels. »
