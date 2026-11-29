# GAME-ENVIRONMENT-SHADOWS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-SHADOWS-R001 | Unit | Exercise the behaviour of: Cast shadow. | The case passes and the game state matches the row. | `tests/game/environment/shadows.test.ts::Shadow casting should cast a shadow` |
| T-1002 | GAME-ENVIRONMENT-SHADOWS-R002 | Unit | Exercise the behaviour of: Set shadow softness. | The case passes and the game state matches the row. | `tests/game/environment/shadows.test.ts::Shadow softness should set shadow softness` |
| T-1003 | GAME-ENVIRONMENT-SHADOWS-R003 | Unit | Exercise the behaviour of: Set shadow distance. | The case passes and the game state matches the row. | `tests/game/environment/shadows.test.ts::Shadow distance should set shadow distance` |
