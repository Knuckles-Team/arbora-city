# GAME-CITY-POWER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CITY-POWER-R001 | Unit | Exercise the behaviour of: Generate power. | The case passes and the game state matches the row. | `tests/game/city/power.test.ts::Power generation should generate power` |
| T-1002 | GAME-CITY-POWER-R002 | Unit | Exercise the behaviour of: Distribute power. | The case passes and the game state matches the row. | `tests/game/city/power.test.ts::Power distribution should distribute power to blocks` |
| T-1003 | GAME-CITY-POWER-R003 | Unit | Exercise the behaviour of: Trigger blackout. | The case passes and the game state matches the row. | `tests/game/city/power.test.ts::Power blackout should trigger a blackout` |
| T-1004 | GAME-CITY-POWER-R004 | Unit | Exercise the behaviour of: Restore power. | The case passes and the game state matches the row. | `tests/game/city/power.test.ts::Power restoration should restore power after blackout` |
| T-1005 | GAME-CITY-POWER-R005 | Unit | Exercise the behaviour of: Darken area. | The case passes and the game state matches the row. | `tests/game/city/power.test.ts::Darken areas should darken a specific block` |
| T-1006 | GAME-CITY-POWER-R006 | Unit | Exercise the behaviour of: Cause blackout. | The case passes and the game state matches the row. | `tests/game/city/power.test.ts::Blackout cause should record blackout cause` |
