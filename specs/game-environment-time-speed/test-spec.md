# GAME-ENVIRONMENT-TIME-SPEED — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-TIME-SPEED-R001 | Unit | Exercise the behaviour of: Set time speed. | The case passes and the game state matches the row. | `tests/game/environment/time-speed.test.ts::Time speed should set time speed` |
| T-1002 | GAME-ENVIRONMENT-TIME-SPEED-R002 | Unit | Exercise the behaviour of: Set day/night ratio. | The case passes and the game state matches the row. | `tests/game/environment/time-speed.test.ts::Day/night ratio should set day/night ratio` |
| T-1003 | GAME-ENVIRONMENT-TIME-SPEED-R003 | Unit | Exercise the behaviour of: Enable accelerated time. | The case passes and the game state matches the row. | `tests/game/environment/time-speed.test.ts::Accelerated time should enable acceleration` |
