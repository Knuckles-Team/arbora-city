# GAME-WEAPONS-WORLD-MODEL — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-WORLD-MODEL-R001 | Unit | Exercise the behaviour of: Render weapon model. | The case passes and the game state matches the row. | `tests/game/weapons-world-model/render.test.ts::render_weapon_model` (planned) |
| T-1002 | GAME-WEAPONS-WORLD-MODEL-R002 | Unit | Exercise the behaviour of: Switch to aiming model. | The case passes and the game state matches the row. | `tests/game/weapons-world-model/aiming.test.ts::switch_to_aiming_model` (planned) |
| T-1003 | GAME-WEAPONS-WORLD-MODEL-R003 | Unit | Exercise the behaviour of: Animate weapon idle. | The case passes and the game state matches the row. | `tests/game/weapons-world-model/idle.test.ts::animate_weapon_idle` (planned) |
| T-1004 | GAME-WEAPONS-WORLD-MODEL-R004 | Unit | Exercise the behaviour of: Check weapon collision. | The case passes and the game state matches the row. | `tests/game/weapons-world-model/collision.test.ts::check_weapon_collision` (planned) |
