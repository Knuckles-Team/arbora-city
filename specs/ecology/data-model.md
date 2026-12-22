# CITY-ECOLOGY — Data model

## Types

| Type | Fields | Row |
|---|---|---|
| `SiteFacts` | `biome`, `slopeDeg`, `altitudeM`, `moisture`, `soilM`, `fertility`, `sunShare`, `waterM`, `windMs` | `CITY-ECOLOGY-R001.1` |
| `SpeciesResponse` | one curve of 4 points for each site fact | `CITY-ECOLOGY-R001.1` |
| `PlantSpecies` | `id`, `group`, `layer`, `response`, `exclusion`, `grammar`, `stages`, `season`, `fuel`, `yield` | `CITY-ECOLOGY-R002.5` |
| `SpeciesGrammar` | `orders[1..5]: count, angle, length, taper, curve, tropism`, `leaf`, `bark` | `CITY-ECOLOGY-R002.1` |
| `PlantId` | plant cell key, layer, candidate number, generation | `CITY-ECOLOGY-R001.6`, `CITY-ECOLOGY-R005.3` |
| `PlantInstance` | 16 bytes: cell, place, variant, turn, scale, state | `CITY-ECOLOGY-R003.4` |
| `StandState` | `stage: open or pioneer or young or mature or old`, `ageYears`, `burnTick` for each level 16 cell | `CITY-ECOLOGY-R001.4` |
| `PlantEntry` | `plant` id or place, `species`, `event: fell or plant or clear or burn or grow`, `tick`, `shape`, `severity` | `CITY-ECOLOGY-R005.3` |
| `FuelCell` | `fine`, `wood`, `crown` in kg/m2, `moistFine`, `moistWood`, `moistLive` | `CITY-ECOLOGY-R006.1` |
| `AnimalSpecies` | `id`, `diet`, `range`, `limit`, `speeds`, `senses`, `group` | `CITY-ECOLOGY-R007.1` |

The plant list of a cell is derived and never saved. Saved are the entries, the stand states and the animal counts.

## State machine: plant

One plant of `CITY-ECOLOGY-R002.2`. Fire, flood and drought give `die`; an axe or a storm gives `fell`.

| From | Event | To |
|---|---|---|
| `sapling` | `grow` | `young` |
| `young` | `grow` | `mature` |
| `sapling` | `die` | `gone` |
| `young` | `die` | `snag` |
| `mature` | `die` | `snag` |
| `young` | `fell` | `fallen` |
| `mature` | `fell` | `fallen` |
| `sapling` | `fell` | `gone` |
| `snag` | `fell` | `fallen` |
| `snag` | `decay` | `fallen` |
| `fallen` | `decay` | `gone` |
| `fallen` | `collect` | `gone` |

Initial: `sapling`
Terminal: `gone`
Refusal: `PLANT_STATE_ILLEGAL`
Illegal pairs: `sapling` with `decay`, `collect`; `young` with `decay`, `collect`; `mature` with `grow`, `decay`, `collect`; `gone` with `grow`, `die`, `fell`, `decay`, `collect`; `snag` with `grow`, `die`, `collect`; `fallen` with `grow`, `die`, `fell`.

## State machine: fire-cell

One cell of `CITY-ECOLOGY-R006.3`.

| From | Event | To |
|---|---|---|
| `unburned` | `heat` | `heating` |
| `heating` | `ignite` | `burning` |
| `heating` | `cool` | `unburned` |
| `burning` | `wet` | `smouldering` |
| `burning` | `spend` | `smouldering` |
| `smouldering` | `flare` | `burning` |
| `smouldering` | `cool` | `burned` |
| `burned` | `regrow` | `unburned` |

Initial: `unburned`
Terminal: none, burned land regrows
Refusal: `FIRE_STATE_ILLEGAL`
Illegal pairs: `unburned` with `ignite`, `cool`, `wet`, `spend`, `flare`, `regrow`; `heating` with `heat`, `wet`, `spend`, `flare`, `regrow`; `burning` with `heat`, `ignite`, `cool`, `flare`, `regrow`; `smouldering` with `heat`, `ignite`, `wet`, `spend`, `regrow`; `burned` with `heat`, `ignite`, `cool`, `wet`, `spend`, `flare`.

## State machine: animal

One animal body of `CITY-ECOLOGY-R007.4`.

| From | Event | To |
|---|---|---|
| `resting` | `wake` | `grazing` |
| `grazing` | `tire` | `resting` |
| `grazing` | `travel` | `moving` |
| `moving` | `arrive` | `grazing` |
| `resting` | `sense` | `alert` |
| `grazing` | `sense` | `alert` |
| `moving` | `sense` | `alert` |
| `alert` | `calm` | `grazing` |
| `alert` | `threat` | `fleeing` |
| `fleeing` | `calm` | `grazing` |
| `alert` | `prey` | `hunting` |
| `hunting` | `reach` | `attacking` |
| `hunting` | `lose` | `grazing` |
| `attacking` | `lose` | `hunting` |
| `attacking` | `win` | `grazing` |
| `alert` | `defend` | `attacking` |
| `resting` | `die` | `dead` |
| `grazing` | `die` | `dead` |
| `moving` | `die` | `dead` |
| `alert` | `die` | `dead` |
| `fleeing` | `die` | `dead` |
| `hunting` | `die` | `dead` |
| `attacking` | `die` | `dead` |

Initial: `grazing`
Terminal: `dead`
Refusal: `ANIMAL_STATE_ILLEGAL`
Illegal pairs: `resting` with `tire`, `travel`, `arrive`, `calm`, `threat`, `prey`, `reach`, `lose`, `win`, `defend`; `grazing` with `wake`, `arrive`, `calm`, `threat`, `prey`, `reach`, `lose`, `win`, `defend`; `moving` with `wake`, `tire`, `travel`, `calm`, `threat`, `prey`, `reach`, `lose`, `win`, `defend`; `alert` with `wake`, `tire`, `travel`, `arrive`, `sense`, `reach`, `lose`, `win`; `fleeing` with `wake`, `tire`, `travel`, `arrive`, `sense`, `threat`, `prey`, `reach`, `lose`, `win`, `defend`; `hunting` with `wake`, `tire`, `travel`, `arrive`, `sense`, `calm`, `threat`, `prey`, `win`, `defend`; `attacking` with `wake`, `tire`, `travel`, `arrive`, `sense`, `calm`, `threat`, `prey`, `reach`, `defend`; `dead` with `wake`, `tire`, `travel`, `arrive`, `sense`, `calm`, `threat`, `prey`, `reach`, `lose`, `win`, `defend`, `die`.
