# GAME-ITEMS-HEALTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-ITEMS-HEALTH-R001 | Unit | Exercise the behaviour of: Define a health item. | The case passes and the game state matches the row. | `tests/game/items-health/types.test.ts::define_a_health_item` (planned) |
| T-1002 | GAME-ITEMS-HEALTH-R002 | Unit | Exercise the behaviour of: Use health item. | The case passes and the game state matches the row. | `tests/game/items-health/use.test.ts::use_health_item` (planned) |
| T-1003 | GAME-ITEMS-HEALTH-R003 | Unit | Exercise the behaviour of: Regenerate health. | The case passes and the game state matches the row. | `tests/game/items-health/regen.test.ts::regenerate_health` (planned) |
| T-1004 | GAME-ITEMS-HEALTH-R004 | Unit | Exercise the behaviour of: Show health on HUD. | The case passes and the game state matches the row. | `tests/game/items-health/hud.test.ts::show_health_on_hud` (planned) |
| T-1005 | GAME-ITEMS-HEALTH-R005 | Unit | Exercise the behaviour of: Block health above max. | The case passes and the game state matches the row. | `tests/game/items-health/cap.test.ts::block_health_above_max` (planned) |
