# GAME-WEAPONS-HOLSTER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-HOLSTER-R001 | Unit | Exercise the behaviour of: Holster current weapon. | The case passes and the game state matches the row. | `tests/game/weapons-holster/holster.test.ts::holster_current_weapon` (planned) |
| T-1002 | GAME-WEAPONS-HOLSTER-R002 | Unit | Exercise the behaviour of: Quick swap weapons. | The case passes and the game state matches the row. | `tests/game/weapons-holster/swap.test.ts::quick_swap_weapons` (planned) |
| T-1003 | GAME-WEAPONS-HOLSTER-R003 | Unit | Exercise the behaviour of: Play holster animation. | The case passes and the game state matches the row. | `tests/game/weapons-holster/anim.test.ts::play_holster_animation` (planned) |
| T-1004 | GAME-WEAPONS-HOLSTER-R004 | Unit | Exercise the behaviour of: Display holstered weapon. | The case passes and the game state matches the row. | `tests/game/weapons-holster/display.test.ts::display_holstered_weapon` (planned) |
