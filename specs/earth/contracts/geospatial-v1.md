# Contract — the geospatial-v1 vocabulary

Provider: medulla MEDULLA-GEOSPATIAL-R001
Consumer: arbora-city CITY-EARTH-R003, CITY-EARTH-R005

## Wire shape

The census of `world.layers.rollup` names exactly the twenty `geospatial-v1` classes: `Aircraft`, `Vessel`, `SpaceObject`, `GroundStation`, `Camera`, `Datacenter`, `Dam`, `SubmarineCable`, `Airport`, `Corridor`, `Airspace`, `Fix`, `Track`, `Prediction`, `ForecastCone`, `CoverageVolume`, `EarthquakeEvent`, `WildfireEvent`, `SpaceLaunchEvent`, `CycloneAdvisoryEvent`. The vocabulary is events, assets and infrastructure only; no person class exists in it, and people are not a query type.

## Refusal codes

None served: vocabulary drift is not a served refusal. A census that names a class outside `geospatial-v1` fails the ethics parity test at the merged head, and the legend renders the served census, never recomputing one.

## Authoritative types

`GEOSPATIAL_CLASSES` in `src/source/earthSource.ts`; the class rollup of `world.layers.rollup`.

## Test vectors

`tests/engine/earth.test.ts::the_globe_holds_no_person_concept`; `tests/source/earthSource.test.ts::the_demo_source_is_deterministic_and_labeled`.
