# GAME-CITY-WATER-SYSTEM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-WATER-SYSTEM-R001 | Unit | Exercise the behaviour of: Generate a river. | The case passes and the game state matches the row. | `tests/game/city/water.test.ts::River generation should generate a river` |
| T-1002 | GAME-CITY-WATER-SYSTEM-R002 | Unit | Exercise the behaviour of: Place a lake. | The case passes and the game state matches the row. | `tests/game/city/water.test.ts::Lake placement should place a lake` |
| T-1003 | GAME-CITY-WATER-SYSTEM-R003 | Unit | Exercise the behaviour of: Simulate water flow. | The case passes and the game state matches the row. | `tests/game/city/water.test.ts::Water flow should simulate water flow` |
| T-1004 | GAME-CITY-WATER-SYSTEM-R004 | Unit | Exercise the behaviour of: Allow boat navigation. | The case passes and the game state matches the row. | `tests/game/city/water.test.ts::Boat navigation should allow boat navigation` |
| T-1005 | GAME-CITY-WATER-SYSTEM-R005 | Unit | Exercise the behaviour of: Render water. | The case passes and the game state matches the row. | `tests/game/city/water.test.ts::Water surface should detect water on a lake` |
