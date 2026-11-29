# GAME-WEAPONS-SWING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-SWING-R001 | Unit | Exercise the behaviour of: Play swing animation. | The case passes and the game state matches the row. | `tests/game/weapons-swing/anim.test.ts::play_swing_animation` (planned) |
| T-1002 | GAME-WEAPONS-SWING-R002 | Unit | Exercise the behaviour of: Detect swing hit. | The case passes and the game state matches the row. | `tests/game/weapons-swing/hit.test.ts::detect_swing_hit` (planned) |
| T-1003 | GAME-WEAPONS-SWING-R003 | Unit | Exercise the behaviour of: Define swing area. | The case passes and the game state matches the row. | `tests/game/weapons-swing/area.test.ts::define_swing_area` (planned) |
| T-1004 | GAME-WEAPONS-SWING-R004 | Unit | Exercise the behaviour of: Apply swing damage. | The case passes and the game state matches the row. | `tests/game/weapons-swing/damage.test.ts::apply_swing_damage` (planned) |
