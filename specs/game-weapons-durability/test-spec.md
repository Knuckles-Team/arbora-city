# GAME-WEAPONS-DURABILITY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-DURABILITY-R001 | Unit | Exercise the behaviour of: Track weapon durability. | The case passes and the game state matches the row. | `tests/game/weapons-durability/track.test.ts::track_weapon_durability` (planned) |
| T-1002 | GAME-WEAPONS-DURABILITY-R002 | Unit | Exercise the behaviour of: Decrease durability. | The case passes and the game state matches the row. | `tests/game/weapons-durability/decrease.test.ts::decrease_durability` (planned) |
| T-1003 | GAME-WEAPONS-DURABILITY-R003 | Unit | Exercise the behaviour of: Display durability. | The case passes and the game state matches the row. | `tests/game/weapons-durability/display.test.ts::display_durability` (planned) |
| T-1004 | GAME-WEAPONS-DURABILITY-R004 | Unit | Exercise the behaviour of: Warn low durability. | The case passes and the game state matches the row. | `tests/game/weapons-durability/warn.test.ts::warn_low_durability` (planned) |
