# GAME-CITY-DRAINAGE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-DRAINAGE-R001 | Unit | Exercise the behaviour of: Place storm drains. | The case passes and the game state matches the row. | `tests/game/city/drainage.test.ts::Storm drain placement should place a storm drain` |
| T-1002 | GAME-CITY-DRAINAGE-R002 | Unit | Exercise the behaviour of: Simulate drainage. | The case passes and the game state matches the row. | `tests/game/city/drainage.test.ts::Drainage simulation should drain water from full drains` |
| T-1003 | GAME-CITY-DRAINAGE-R003 | Unit | Exercise the behaviour of: Detect flooding. | The case passes and the game state matches the row. | `tests/game/city/drainage.test.ts::Flooding detection should detect flooding from full drains` |
| T-1004 | GAME-CITY-DRAINAGE-R004 | Unit | Exercise the behaviour of: Block drains. | The case passes and the game state matches the row. | `tests/game/city/drainage.test.ts::Storm drain placement should not exceed max drains (200)` |
