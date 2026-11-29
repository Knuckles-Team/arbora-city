# GAME-CRAFTING-EFFECTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-CRAFTING-EFFECTS-R001 | Unit | Exercise the behaviour of: Define item effect. | The case passes and the game state matches the row. | `tests/game/crafting-effects/define.test.ts::define_item_effect` (planned) |
| T-1002 | GAME-CRAFTING-EFFECTS-R002 | Unit | Exercise the behaviour of: Set effect duration. | The case passes and the game state matches the row. | `tests/game/crafting-effects/duration.test.ts::set_effect_duration` (planned) |
| T-1003 | GAME-CRAFTING-EFFECTS-R003 | Unit | Exercise the behaviour of: Check effect stacking. | The case passes and the game state matches the row. | `tests/game/crafting-effects/stack.test.ts::check_effect_stacking` (planned) |
| T-1004 | GAME-CRAFTING-EFFECTS-R004 | Unit | Exercise the behaviour of: Apply effect to player. | The case passes and the game state matches the row. | `tests/game/crafting-effects/apply.test.ts::apply_effect_to_player` (planned) |
