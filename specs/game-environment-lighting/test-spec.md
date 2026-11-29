# GAME-ENVIRONMENT-LIGHTING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ENVIRONMENT-LIGHTING-R001 | Unit | Exercise the behaviour of: Set global lighting. | The case passes and the game state matches the row. | `tests/game/environment-lighting/global.test.ts::set_global_lighting` (planned) |
| T-1002 | GAME-ENVIRONMENT-LIGHTING-R002 | Unit | Exercise the behaviour of: Set ambient lighting. | The case passes and the game state matches the row. | `tests/game/environment-lighting/ambient.test.ts::set_ambient_lighting` (planned) |
| T-1003 | GAME-ENVIRONMENT-LIGHTING-R003 | Unit | Exercise the behaviour of: Add a point light. | The case passes and the game state matches the row. | `tests/game/environment-lighting/point.test.ts::add_a_point_light` (planned) |
| T-1004 | GAME-ENVIRONMENT-LIGHTING-R004 | Unit | Exercise the behaviour of: Remove a point light. | The case passes and the game state matches the row. | `tests/game/environment-lighting/remove.test.ts::remove_a_point_light` (planned) |
| T-1005 | GAME-ENVIRONMENT-LIGHTING-R005 | Unit | Exercise the behaviour of: Set light color. | The case passes and the game state matches the row. | `tests/game/environment-lighting/color.test.ts::set_light_color` (planned) |
| T-1006 | GAME-ENVIRONMENT-LIGHTING-R006 | Unit | Exercise the behaviour of: Set light intensity. | The case passes and the game state matches the row. | `tests/game/environment-lighting/intensity.test.ts::set_light_intensity` (planned) |
| T-1007 | GAME-ENVIRONMENT-LIGHTING-R007 | Unit | Exercise the behaviour of: Toggle all lights. | The case passes and the game state matches the row. | `tests/game/environment-lighting/toggle.test.ts::toggle_all_lights` (planned) |
