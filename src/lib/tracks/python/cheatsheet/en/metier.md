# Domain: weather, formats, mapping

Vocabulary matters as much as code: on a climatological reference, confusing
*normal* with *average*, *analysis* with *forecast*, *station* with *grid
point* shows straight away.

## Data objects

| Term | Definition | What to say |
|---|---|---|
| **Station** / site | where an observation comes from, identified by a code (WIGOS or internal) | an entity with a position, an altitude, an activity period, hardware changes |
| **Parameter** | what is measured: temperature, rain, wind, humidity, pressure, radiation | always with a **unit** and a **height** (T at 2 m, wind at 10 m) |
| **Observation** | value of a parameter, for a station, at an instant | also carries a **quality code** and the actual time |
| **Time series** | ordered sequence of values of one parameter, on a regular step | the most frequent API object: `(station, parameter, period)` |
| **Long-term series** | a long series, with homogeneity in mind | "temperature series" |
| **Time step** | interval between two values: 6 min, hourly, daily | say "hourly step", not "sampling" |
| **Aggregate** | value computed over a window: total, mean, min/max | state the window and the completeness rule (≥ 20 h out of 24) |
| **Missing value** | absence of measurement, sentinel `-999` or `NaN` | `-999` is **data**: convert it explicitly |
| **Quality code** | raw, validated, doubtful, estimated, wrong | never average without filtering |
| **Normal** | 30-year average, WMO **1991-2020** reference | it is not the average of the whole history |
| **Anomaly** | deviation from the normal | "+2.3 °C against the 1991-2020 normal" |
| **Reanalysis** | history rebuilt with a frozen model (ERA5) | long, homogeneous data on a grid |
| **Analysis** | state of the atmosphere estimated at an instant | not to be confused with **forecast** |
| **Run** / **lead time** | launch (00/06/12/18 UTC) / delay (+6 h, +48 h) | "the 12 UTC run, 24 h lead time" |
| **Ensemble** / members | perturbed runs giving a distribution | probabilities are derived from it |
| **Grid** / grid point | regular spatial tiling; resolution = cell size | a grid point is not a station |
| **Field** | quantity defined at every point: `temp(time, lat, lon)` | the xarray object, as opposed to the pandas series |
| **Episode** | run of days above a threshold, or a remarkable accumulation | defined by **a threshold + a duration** |
| **Percentile** | threshold value of a reference distribution | qualifies an extreme with no arbitrary threshold |
| **Degree days** | accumulated deviations from 18 °C, heating/cooling | "degree days, base 18" |
| **PET** | potential evapotranspiration (Penman-Monteith) | in mm, like rain |
| **Homogenization** | correction of the breaks in a series | raw ≠ homogenized |
| **Gap filling** | estimation of missing values (regression, kriging) | distinguish measured from estimated |

## Quantities and units

| Quantity | Notation | Unit | Note |
|---|---|---|---|
| Temperature | `T`, `T2m` | °C | daily Tmin/Tmax over 24 h |
| Precipitation | `RR` | mm (1 mm = 1 L/m²) | an accumulation, never a mean |
| Mean wind | `FF`, `WS10m` | m/s or km/h | plus direction in degrees (0 = north) |
| Gust | `FX` | m/s | max over a window (10 min) |
| Relative humidity | `U`, `RH` | % | depends on T, do not average naively |
| Pressure | `P`, `MSL` | hPa | reduced to mean sea level |
| Radiation | `G`, `SSRD` | W/m², J/m² | the basis of energy budgets |
| Cloud cover | `N` | oktas (0-8) | a discrete quantity |
| Snow depth | `HNEIGE` | cm | 0 or 6 UTC depending on the convention |
| Visibility | `VV` | m or km | road alert thresholds |

## Formats

| Format | Role | Python tools |
|---|---|---|
| **CSV / Parquet** | analytical exports, exchanges | `pandas`, `polars`, `pyarrow` |
| **netCDF + CF** | grid archives and climate, self-describing | `netCDF4`, `h5netcdf`, `xarray` |
| **GRIB** | exchange of **forecasts** (ARPEGE, AROME, IFS) | `eccodes`, `cfgrib`, `pygrib` |
| **BUFR** | WMO **observations**, very compact | `eccodes`, `meteosat` |
| **GeoJSON** | geometries for web maps | `json`, `geopandas` |
| **Zarr** | chunked storage on cloud, parallel reads | `zarr`, `xarray` |

### netCDF

A netCDF file describes its own content in three blocks:

| Block | Content |
|---|---|
| **dimensions** | named axes and sizes: `time=3650`, `lat=721`, `lon=1440`; a dimension can be unlimited |
| **variables** | typed n-D arrays indexed on those dimensions: `temp(time, lat, lon)` |
| **attributes** | metadata: `units`, `long_name`, `_FillValue`, `Conventions` |

The **CF conventions** make all of this interoperable: a `lat` variable with
`units = "degrees_north"` is recognized as a latitude, and
`units = "days since 1950-01-01"` is decoded into dates by xarray.

netCDF-4 = HDF5 under the hood: compression, chunking, groups. So a `.nc` is
not necessarily readable by every HDF5 tool, and the other way round.

```python
import xarray as xr

ds = xr.open_dataset("reanalyse.nc", chunks={"time": 365})
ds.temp.sel(time=slice("2024-01-01", "2024-12-31"), lat=48.8, lon=2.3,
            method="nearest").mean(dim="time")
ds.to_netcdf("moyenne.nc")
```

Command-line tools: `ncdump -h` (header), `cdo` and `nco` (bulk
operations).

### GRIB

A GRIB file is a sequence of independent **binary messages**: header
(parameter, level, lead time, grid, date) + compressed data.

| | netCDF | GRIB |
|---|---|---|
| Usage | archives, climate, analysis | forecast exchange |
| Structure | dimensions + variables + attributes | N independent messages |
| Metadata | rich, named, CF | encoded header, less readable |
| Random access | easy (chunking) | hard without an index |
| Ecosystem | `netCDF4`, `h5netcdf`, xarray | `eccodes`, `cfgrib`, `pygrib`, iris |

```python
ds = xr.open_dataset("arome.grib", engine="cfgrib",
                     filter_by_keys={"shortName": "t2m"})
```

Once in xarray, the difference disappears: GRIB is often converted to netCDF
or Zarr for repeated analysis (decoding GRIB is expensive).

### The typical pipeline

```
station observations (CSV/SQL)  -> pandas or polars -> aggregation, series
model output (GRIB)             -> xarray (cfgrib)  -> fields on a grid
reanalyses / climate (netCDF)   -> xarray (+ dask)  -> big cubes, parallel
                                -> numpy            -> core computation
```

## pandas, polars, numpy, xarray

| Library | Dimensions | Real role |
|---|---|---|
| `numpy` | n-D, **unlabelled** | computation engine, the axes have no name |
| `pandas` | `Series` 1D, `DataFrame` **2D** | tabular analysis, index, groupby, merge |
| `polars` | 1D / **2D** | same scope as pandas, faster |
| `xarray` | `DataArray` **n-D labelled**, `Dataset` | physical fields on a grid |

**polars is not "fast xarray", it is "fast pandas".** Same 2-dimension limit,
but: no index, Arrow in memory, expression API
(`df.filter(pl.col("t") > 30)`), `LazyFrame` (`scan_csv().collect()`) with
streaming and multithreading.

A `temp(time, lat, lon)` cube has to be flattened to 2D for polars: the
semantics of the axes are lost. That is xarray's job, with
`ds.to_dataframe()` then `pl.from_pandas(...)` if needed.

## Web mapping

The OpenLayers model: **a map contains layers, a layer reads a source, a source
produces geometries that a style draws.**

| Object | Role |
|---|---|
| `Map` | container: DOM target, layers, interactions, controls |
| `View` | camera: `center`, `zoom`, `projection`, `extent` |
| `Layer` | `TileLayer`, `ImageLayer`, `VectorLayer`, `VectorTileLayer`, `HeatmapLayer` |
| `Source` | `OSM`, `XYZ`, `TileWMS`, `ImageWMS`, `WMTS`, `VectorSource`, `Cluster` |
| `Feature` | geometry + properties (`feature.get("temp")`) |
| `Style` | `Fill`, `Stroke`, `Circle`, `Icon`, `Text`; can be a function |
| `Overlay` | anchored DOM element: this is how you build a popup |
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

### Cross-cutting concepts

| Term | Definition |
|---|---|
| **CRS / EPSG** | `4326` lon/lat WGS84, `3857` Web Mercator (OL default, meters), `2154` Lambert-93 |
| **Reprojection** | OL reprojects rasters on the fly; that is its edge over Leaflet |
| **Tiles** | XYZ (`z/x/y`), TMS (inverted Y), WMTS (`TileMatrixSet`) |
| **Vector tiles (MVT)** | geometries + attributes rendered on the client |
| **WMS / WMTS / WFS** | image on demand / pre-computed tiles / vector objects |
| **GetFeatureInfo** | the value under a pixel in a WMS layer |
| **OGC API** | REST replacements: Tiles, Maps, Features, **EDR** |
| **EDR** | query a field by `position`, `radius`, `area`, `cube`, `trajectory` |
| **Extent** | `[minX, minY, maxX, maxY]` in the CRS of the view |

### Competitors

| Library | Strengths | Limits | When to choose it |
|---|---|---|---|
| **OpenLayers** | native OGC, raster reprojection, fine-grained CRS | verbose, widgets to code yourself | business GIS, WMS/WMTS feeds → **the weather case** |
| **Leaflet** | simple, huge ecosystem | no rotation, no native vector tiles | simple public map |
| **MapLibre GL JS** | WebGL, vector tiles, rotation, BSD | requires vector tiles, limited reprojection | vector basemaps, zero budget |
| **Mapbox GL JS** | same base + services | proprietary license and billing | already a Mapbox customer |
| **deck.gl** | millions of points, GPU aggregations | not a complete map | massive data-viz |
| **CesiumJS** | 3D globe, time-stamped data | heavier | 3D, temporal animation |
| **ArcGIS Maps SDK** | geospatial analysis, widgets | Esri license | company already on Esri |
| **Google Maps** | address/POI | billing, no self-hosting | consumer "address" map |

### Performance

- few features → `VectorLayer` + Canvas;
- tens of thousands → `WebGLPointsLayer` or `VectorTileLayer`;
- `strategy: bbox` to load only the visible extent;
- `Cluster` to group them;
- DOM `Overlay` for popups;
- `hitTolerance` on `forEachFeatureAtPixel`, and throttle `pointermove`.

### The interview line

> "OpenLayers because the reference already publishes OGC feeds (WMS/WMTS) and
> raster reprojection is native; Leaflet for a simple map, MapLibre if the
> basemaps are vector."
