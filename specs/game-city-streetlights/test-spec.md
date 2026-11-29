# GAME-CITY-STREETLIGHTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-STREETLIGHTS-R001 | Unit | Exercise the behaviour of: Place street lights. | The case passes and the game state matches the row. | `tests/game/city/streetlights.test.ts::Street light placement should place lights with default LED type` |
| T-1002 | GAME-CITY-STREETLIGHTS-R002 | Unit | Exercise the behaviour of: Define street light type. | The case passes and the game state matches the row. | `tests/game/city/streetlights.test.ts::Street light placement should place lights with default LED type` |
| T-1003 | GAME-CITY-STREETLIGHTS-R003 | Unit | Exercise the behaviour of: Toggle street lights. | The case passes and the game state matches the row. | `tests/game/city/streetlights.test.ts::Street light placement should place lights with default LED type` |
| T-1004 | GAME-CITY-STREETLIGHTS-R004 | Unit | Exercise the behaviour of: Dim street lights. | The case passes and the game state matches the row. | `tests/game/city/streetlights.test.ts::Street light placement should place lights with default LED type` |
| T-1005 | GAME-CITY-STREETLIGHTS-R005 | Unit | Exercise the behaviour of: Power outage street lights. | The case passes and the game state matches the row. | `tests/game/city/streetlights.test.ts::Power outage should turn off lights during outage` |
