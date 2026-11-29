# GAME-ENVIRONMENT-WIND — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-WIND-R001 | Unit | Exercise the behaviour of: Set wind strength. | The case passes and the game state matches the row. | `tests/game/environment/wind.test.ts::Wind strength should set wind strength` |
| T-1002 | GAME-ENVIRONMENT-WIND-R002 | Unit | Exercise the behaviour of: Animate wind visuals. | The case passes and the game state matches the row. | `tests/game/environment/wind.test.ts::Wind visuals should animate wind visuals` |
| T-1003 | GAME-ENVIRONMENT-WIND-R003 | Unit | Exercise the behaviour of: Play wind audio. | The case passes and the game state matches the row. | `tests/game/environment/wind.test.ts::Wind audio should play wind audio` |
| T-1004 | GAME-ENVIRONMENT-WIND-R004 | Unit | Exercise the behaviour of: Affect physics with wind. | The case passes and the game state matches the row. | `tests/game/environment/wind.test.ts::Wind physics should affect lighter objects more` |
