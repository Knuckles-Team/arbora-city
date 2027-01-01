# CITY-PLANET — Data model

## Types

| Type | Fields | Row |
|---|---|---|
| `DrainageGrid` | `level: number`, `cells: number`, `elev: Float32Array`, `area: Float32Array`, `filled: Float32Array`, `dir: Int32Array`, `acc: Float32Array`, `discharge: Float32Array` | `CITY-PLANET-R016.1`, `CITY-PLANET-R016.2` |
| `RiverPath` | `cells: Int32Array`, `width: Float32Array`, `depth: Float32Array`, `sink: 'ocean' \| 'lake'` | `CITY-PLANET-R016.3` |
| `LakeState` | `cells: Int32Array`, `level: number`, `state: 'fresh' \| 'salt' \| 'pan'`, `outlet: number` | `CITY-PLANET-R016.4` |
| `WaterTable` | `depth: Float32Array`, `cellsUnderTable: Int32Array`, `springs: Int32Array` | `CITY-PLANET-R016.7` |
| `WaterWindow` | `cols: number`, `rows: number`, `spacing: number`, `depth: Float32Array`, `origin: BodyVec3`, `bandCells: number` | `CITY-PLANET-R016.6` |
| `PlanetScale` | `levels: number`, `rootEdgeM: number`, `leafM: number` | `CITY-PLANET-R020.1` |
| `BrickKey` | 32 hexadecimal digits: 3 bits octant, 6 bits level, 119 bits Morton path from the top; four `u32` on the GPU | `CITY-PLANET-R020.2` |
| `BrickRecord` | `key`, `state`, `revision`, `need`, `slot`, `blend` | `CITY-PLANET-R020.6`, `CITY-PLANET-R020.7` |
| `EditEntry` | `seq`, `clientId`, `kind: terrain or plant or revoke or restore`, `op`, `params`, `bounds: [BrickKey, BrickKey]`, `editLevel`, `actor`, `tick`, `grantId`, `approvalId?` | `CITY-PLANET-R019.5` |
| `SnapshotBrick` | `key`, `lastSeq`, `distance: Int8Array`, `material: Uint8Array`, `digest` | `CITY-PLANET-R019.12` |
| `EditPolicy` | `mode: open or claims or locked`, `terraform: role`, `freeBuild: boolean`, `playerFire: boolean` | `CITY-PLANET-R019.9` |
| `HexCellId` | 64 bits: 7 zero in the most significant position, 5 level, 4 root diamond (0 to 9 the committed face-pair diamonds, 10 and 11 the two reserved-corner pentagons outside the diamonds, 12 to 15 refuse), 48 path, the base-4 canonical label of the cell inside its diamond; the cell is the vertex grid of the geodesic icosahedron and holds the directions closer to its centre than to any other centre of its level | `CITY-PLANET-R021.1` |
| `Claim` | `owner`, `cells: compacted HexCellId[]` | `CITY-PLANET-R021.3` |
| `RockMaterial` | `id`, `colour`, `hardness`, `density`, `talusDeg`, `erosion` | `CITY-PLANET-R022.3` |
| `CaveSystem` | `cell`, `chambers[]`, `passages[]`, `entrances[]`, `biome[]` | `CITY-PLANET-R023.1` |
| `UndergroundInfo` | `depthM`, `volumeM3`, `skyFraction`, `openings` | `CITY-PLANET-R023.5` |
| `SnowField` | `waterMm`, `densityKgM3`, `iceCm`, `lastTick` for each cell | `CITY-PLANET-R024.1`, `CITY-PLANET-R024.3` |

## Tables

| Table | Key | Value |
|---|---|---|
| River threshold | discharge | a cell carries a river at discharge of at least 1 m3/s (`CITY-PLANET-R016.3`) |
| River width | discharge in m3/s | 2 m times the square root of the discharge, floored at 2 m (`CITY-PLANET-R016.3`) |
| River depth | width | 0.3 times the width (`CITY-PLANET-R016.3`) |
| Water table | climate aridity | 0 m where rain exceeds evaporation, 200 m in the driest (`CITY-PLANET-R016.7`) |
| Survey tiers | tier | global level 8, regional level 16 in 30 km, local level 20 in 2 km (`CITY-PLANET-R016.9`) |
| Water authority | window | 256 by 256 cells of 8 m at 10 Hz, at most 4 windows (`CITY-PLANET-R016.10`) |
| Basin recompute budget | edit size | 50 ms local, 5 s per 1 km brush (`CITY-PLANET-R016.5`) |
| Window bounds | window | 1024 by 1024 cells at 2 m spacing; handoff band is the outer 128 cells (`CITY-PLANET-R016.6`) |

## Level counts

`levels = ceil(log2(2R / (16 x leaf))) + 1`, with `R` as the radius plus 20 km (`CITY-PLANET-R020.1`).

| Mean radius | leaf 5 cm | leaf 1 cm | leaf 4 mm |
|---|---|---|---|
| 6371 km | 25 | 28 | 29 |
| 12742 km | 26 | 29 | 30 |
| 69911 km | 29 | 31 | 33 |
| 696340 km | 32 | 35 | 36 |

## Edit operations

`s` is the signed distance of the field, negative in rock. All operations are rows of `EDIT_OPS` (`CITY-PLANET-R019.2`).

| Operation | Parameters | Effect on `s` |
|---|---|---|
| `dig` | shape sphere or box, centre, turn, radius | `max(s, -shape)` |
| `tunnel` | path, width, height | `max(s, -capsule)` |
| `fill` | shape, material | `min(s, shape)` |
| `deposit` | thickness grid, material | `min(s, sheet)` |
| `flatten` | plane, radius | blend toward the plane distance |
| `grade` | path, width, side slopes | cut and fill to the profile |
| `crater` | centre, diameter, depth, kind | replace by the radial profile |
| `smooth` | grid of 32 by 32 by 32 corrections | `s + correction` |
| `paint` | shape, material | none |

## Edit entry

The entry of the log (`CITY-PLANET-R019.5`). On the wire each name is in snake case.

| Field | Type | Meaning |
|---|---|---|
| `seq` | integer from 1 | The place in the one order of the log |
| `clientId` | text, at most 36 characters | The id that the client gave the edit |
| `kind` | `edit` | The schema of the entry |
| `op` | a name of `EDIT_OPS` | The operation |
| `params` | object | The parameters of the operation, as below |
| `bounds` | two brick keys, each 32 lowercase hexadecimal digits | The two corner bricks |
| `editLevel` | integer 0 to 39 | The brick level of the edit |
| `actor` | text, at most 64 characters | The opaque player id |
| `tick` | integer | The time of the edit in simulation ticks |
| `grantId` | text, at most 64 characters | The grant of the session |
| `approvalId` | text, at most 64 characters, optional | The approval of a brush above 32 m |

`params` holds the fields of its operation in the table of edit operations. Positions and sizes are integers in millimetres. `material` is the material id. A path holds 2 to 16 points, and a longer path is several entries. A grid is one field `grid` with base64 of at most 32 KiB of raw bytes. Only `smooth` and `deposit` have one. The entry without `grid` is at most 1 KiB of JSON.

## State machine: local-edit

An edit of `CITY-PLANET-R019.13` on the client that made it.

| From | Event | To |
|---|---|---|
| `proposed` | `accept` | `accepted` |
| `proposed` | `refuse` | `refused` |
| `proposed` | `timeout` | `unanswered` |
| `unanswered` | `accept` | `accepted` |
| `unanswered` | `refuse` | `refused` |
| `accepted` | `store` | `durable` |

Initial: `proposed`
Terminal: `refused`, `durable`
Refusal: `EDIT_STATE_ILLEGAL`
Illegal pairs: `proposed` with `store`; `accepted` with `accept`, `refuse`, `timeout`; `refused` with `accept`, `refuse`, `timeout`, `store`; `unanswered` with `timeout`, `store`; `durable` with `accept`, `refuse`, `timeout`, `store`.

## State machine: brick

A brick of `CITY-PLANET-R020.7`. A `stale` brick keeps its old content on screen while the new content generates.

| From | Event | To |
|---|---|---|
| `absent` | `request` | `requested` |
| `requested` | `start` | `generating` |
| `requested` | `expire` | `absent` |
| `generating` | `finish` | `ready` |
| `generating` | `expire` | `absent` |
| `ready` | `show` | `visible` |
| `ready` | `edit` | `stale` |
| `requested` | `edit` | `requested` |
| `generating` | `edit` | `requested` |
| `ready` | `retire` | `absent` |
| `visible` | `edit` | `stale` |
| `visible` | `retire` | `retiring` |
| `stale` | `finish` | `visible` |
| `stale` | `retire` | `retiring` |
| `stale` | `edit` | `stale` |
| `retiring` | `edit` | `stale` |
| `retiring` | `show` | `visible` |
| `retiring` | `gone` | `absent` |

Initial: `absent`
Terminal: none, a brick may return at any time
Refusal: `BRICK_STATE_ILLEGAL`
Illegal pairs: `absent` with `start`, `expire`, `finish`, `show`, `edit`, `retire`, `gone`; `requested` with `request`, `finish`, `show`, `retire`, `gone`; `generating` with `request`, `start`, `show`, `retire`, `gone`; `ready` with `request`, `start`, `expire`, `finish`, `gone`; `visible` with `request`, `start`, `expire`, `finish`, `show`, `gone`; `stale` with `request`, `start`, `expire`, `show`, `gone`; `retiring` with `request`, `start`, `expire`, `finish`, `retire`.

## Residency

The sparse brick tree and the disk cache of `CITY-PLANET-R020.6`.

| Fact | Value |
|---|---|
| One slot | one brick's ground content of at most 128 KiB: the 18 by 18 by 18 lattice of `CITY-RENDER-R019.1` as f32 (23328 bytes) and one splat of at most 16 bytes for each crossed cell (93312 bytes at worst) |
| Slots from the table | the ground part of `CITY-PERF-R019.6` in MiB times 8: 15872 on desktop, 7168 on laptop |
| Eviction bound | the free slots at most `floor(capacity x 0.03)`: out-of-view bricks leave first, by the lowest screen need and then the key |
| Needed parent | a resident brick with a non-absent descendant: never evicted, counted against the capacity |
| Disk cache | at most the table's 2048 MiB in the private file system of the origin; key: brick key, recipe digest, edit digest; the least recently used entry leaves first; results of at most 5 ms of CPU stay out |
