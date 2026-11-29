# GAME-SIMULATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SIMULATION-R001 | Contract | Exercise the behaviour of: Tile map creation. | The case passes and the game state matches the row. | `city-map.test.ts::createTileMap` |
| T-1002 | GAME-SIMULATION-R001.1 | Contract | Exercise the behaviour of: Load time. | The case passes and the game state matches the row. | `city-map.test.ts::loadTime` |
| T-1003 | GAME-SIMULATION-R002 | Contract | Exercise the behaviour of: Terrain generation. | The case passes and the game state matches the row. | `terrain.test.ts::terrainRange` |
| T-1004 | GAME-SIMULATION-R003 | Contract | Exercise the behaviour of: Road placement. | The case passes and the game state matches the row. | `roads.test.ts::roadGrid` |
| T-1005 | GAME-SIMULATION-R004 | Contract | Exercise the behaviour of: Zone assignment. | The case passes and the game state matches the row. | `zones.test.ts::zoneRatio` |
| T-1006 | GAME-SIMULATION-R005 | Contract | Exercise the behaviour of: Citizen pool creation. | The case passes and the game state matches the row. | `citizens.test.ts::citizenCount` |
| T-1007 | GAME-SIMULATION-R005.1 | Contract | Exercise the behaviour of: Citizen validity. | The case passes and the game state matches the row. | `citizens.test.ts::citizenValid` |
| T-1008 | GAME-SIMULATION-R006 | Contract | Exercise the behaviour of: Citizen movement. | The case passes and the game state matches the row. | `citizens.test.ts::citizenMove` |
| T-1009 | GAME-SIMULATION-R006.1 | Contract | Exercise the behaviour of: Destination reach. | The case passes and the game state matches the row. | `citizens.test.ts::citizenArrive` |
