# GAME-CITY-PARKS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-PARKS-R001 | Unit | Exercise the behaviour of: Place a park. | The case passes and the game state matches the row. | `tests/game/city/parks.test.ts::Park placement should place a park` |
| T-1002 | GAME-CITY-PARKS-R002 | Unit | Exercise the behaviour of: Add park objects. | The case passes and the game state matches the row. | `tests/game/city/parks.test.ts::Park objects should add a bench to a park` |
| T-1003 | GAME-CITY-PARKS-R003 | Unit | Exercise the behaviour of: Allow park activities. | The case passes and the game state matches the row. | `tests/game/city/parks.test.ts::Park activities should start an activity` |
| T-1004 | GAME-CITY-PARKS-R004 | Unit | Exercise the behaviour of: Spawn park NPCs. | The case passes and the game state matches the row. | `tests/game/city/parks.test.ts::Park NPCs should spawn an NPC in a park` |
| T-1005 | GAME-CITY-PARKS-R005 | Unit | Exercise the behaviour of: Render park. | The case passes and the game state matches the row. | `tests/game/city/parks.test.ts::Park placement should place a park` |
