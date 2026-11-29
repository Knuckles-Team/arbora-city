# GAME-CITY-CONSTRUCTION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-CONSTRUCTION-R001 | Unit | Exercise the behaviour of: Place construction zone. | The case passes and the game state matches the row. | `tests/game/city/construction.test.ts::Construction zone placement should place a construction zone` |
| T-1002 | GAME-CITY-CONSTRUCTION-R002 | Unit | Exercise the behaviour of: Place construction vehicles. | The case passes and the game state matches the row. | `tests/game/city/construction.test.ts::Construction zone placement should place vehicles with the zone` |
| T-1003 | GAME-CITY-CONSTRUCTION-R003 | Unit | Exercise the behaviour of: Close road. | The case passes and the game state matches the row. | `tests/game/city/construction.test.ts::Road closure should close a road near the zone` |
| T-1004 | GAME-CITY-CONSTRUCTION-R004 | Unit | Exercise the behaviour of: Progress construction. | The case passes and the game state matches the row. | `tests/game/city/construction.test.ts::Construction progress should progress a zone over time` |
| T-1005 | GAME-CITY-CONSTRUCTION-R005 | Unit | Exercise the behaviour of: Complete construction. | The case passes and the game state matches the row. | `tests/game/city/construction.test.ts::Construction progress should complete at 100% progress` |
