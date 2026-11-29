# GAME-SIMULATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-101 | GAME-SIMULATION-R001 | Contract | Create a tile map with dimensions 512 by 512. | The buffer has 262144 tiles. Each tile has zone, elevation, and road fields. | `city-map.test.ts::createTileMap` |
| T-102 | GAME-SIMULATION-R002 | Contract | Generate terrain with a noise function. | All elevation values are between zero and ten. | `terrain.test.ts::terrainRange` |
| T-103 | GAME-SIMULATION-R003 | Contract | Place roads on a grid. | Roads exist at every eighth row and column. The grid is connected. | `roads.test.ts::roadGrid` |
| T-104 | GAME-SIMULATION-R004 | Contract | Assign zones to non-road tiles. | The residential to commercial ratio is at least two to one. Every tile has a zone. | `zones.test.ts::zoneRatio` |
| T-105 | GAME-SIMULATION-R005 | Contract | Initialize a citizen pool. | The pool has one thousand citizens. Each has valid home and work tiles. | `citizens.test.ts::citizenCount` |
| T-106 | GAME-SIMULATION-R005.1 | Contract | Verify citizen tile assignments. | All home and work tiles are non-road tiles. All citizens start at home. | `citizens.test.ts::citizenValid` |
| T-107 | GAME-SIMULATION-R006 | Contract | Run one simulation tick on a city with citizens. | At least one citizen's position changed. | `citizens.test.ts::citizenMove` |
| T-108 | GAME-SIMULATION-R006.1 | Contract | Run one hundred ticks on a citizen with a reachable destination. | The citizen reaches its destination tile within one hundred ticks. | `citizens.test.ts::citizenArrive` |

## Negative and boundary cases

- T-102: Noise function produces values outside the valid range. Must clamp to zero to ten.
- T-103: Road grid on an odd-sized map. Roads must still form a connected grid.
- T-104: Map with all non-road tiles. The ratio must still be at least two to one.

## Quality and release proof

Run `npx vitest run tests/simulation.test.ts` on the `tests/` directory.
