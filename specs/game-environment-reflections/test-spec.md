# GAME-ENVIRONMENT-REFLECTIONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-REFLECTIONS-R001 | Unit | Exercise the behaviour of: Set reflection type. | The case passes and the game state matches the row. | `tests/game/environment/reflections.test.ts::Reflection type should set reflection type` |
| T-1002 | GAME-ENVIRONMENT-REFLECTIONS-R002 | Unit | Exercise the behaviour of: Set reflection quality. | The case passes and the game state matches the row. | `tests/game/environment/reflections.test.ts::Reflection quality should set reflection quality` |
| T-1003 | GAME-ENVIRONMENT-REFLECTIONS-R003 | Unit | Exercise the behaviour of: Generate cube map. | The case passes and the game state matches the row. | `tests/game/environment/reflections.test.ts::Cube map generation should generate a cube map` |
