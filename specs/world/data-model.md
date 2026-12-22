# CITY-WORLD — Data model

This file holds the types of the roads and the land check on a planet. The types of the city itself are in [spec.md](spec.md).

## Types

| Type | Fields | Row |
|---|---|---|
| `RoadPlan` | `line: BodyVec3[]`, `heights`, `sections: grade or bridge or tunnel or culvert`, `price`, `earthM3` | `CITY-WORLD-R129.1` |
| `RoadSection` | `kind`, `from`, `to`, `state: open or closed`, `repair?` | `CITY-WORLD-R129.5` |
| `BridgePlan` | `type: culvert or beam or arch or truss or suspension`, `span`, `deck`, `piers` | `CITY-WORLD-R129.3` |
| `TileScore` | `dry`, `slope`, `bearing`, `water`, `access`, `state` | `CITY-WORLD-R130.1` |

## State machine: tile-safety

One settlement tile of `CITY-WORLD-R130.2`. `flood` is more than 0.5 m of water that stands for more than one game hour. `bury` is lava or more than 3 m of water. `clear` is the removal of either. In `flooded` the buildings are closed and can be repaired.

| From | Event | To |
|---|---|---|
| `safe` | `fall` | `watched` |
| `safe` | `fall-far` | `unsafe` |
| `watched` | `rise` | `safe` |
| `watched` | `fall` | `unsafe` |
| `unsafe` | `rise` | `watched` |
| `safe` | `bury` | `lost` |
| `watched` | `bury` | `lost` |
| `unsafe` | `bury` | `lost` |
| `safe` | `flood` | `flooded` |
| `watched` | `flood` | `flooded` |
| `unsafe` | `flood` | `flooded` |
| `flooded` | `bury` | `lost` |
| `flooded` | `clear` | `unsafe` |
| `lost` | `clear` | `unsafe` |

Initial: `safe`
Terminal: none, cleared land may be used again
Refusal: `TILE_STATE_ILLEGAL`
Illegal pairs: `safe` with `rise`, `clear`; `watched` with `fall-far`, `clear`; `unsafe` with `fall`, `fall-far`, `clear`; `flooded` with `fall`, `fall-far`, `rise`, `flood`; `lost` with `fall`, `fall-far`, `rise`, `flood`, `bury`.
