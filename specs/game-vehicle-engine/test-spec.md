# GAME-VEHICLE-ENGINE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-VEHICLE-ENGINE-R001 | Unit | Exercise the behaviour of: Track engine health. | The case passes and the game state matches the row. | `tests/game/vehicle-engine/vehicle-engine.test.ts::track_engine_health` (planned) |
| T-1002 | GAME-VEHICLE-ENGINE-R002 | Unit | Exercise the behaviour of: Reduce engine power. | The case passes and the game state matches the row. | `tests/game/vehicle-engine/vehicle-engine.test.ts::reduce_engine_power` (planned) |
| T-1003 | GAME-VEHICLE-ENGINE-R003 | Unit | Exercise the behaviour of: Fail engine. | The case passes and the game state matches the row. | `tests/game/vehicle-engine/vehicle-engine.test.ts::fail_engine` (planned) |
