# GAME-WEAPONS-KILL-XP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-KILL-XP-R001 | Unit | Exercise the behaviour of: Award kill XP. | The case passes and the game state matches the row. | `tests/game/weapons-xp-kill/award.test.ts::award_kill_xp` (planned) |
| T-1002 | GAME-WEAPONS-KILL-XP-R002 | Unit | Exercise the behaviour of: Display kill XP. | The case passes and the game state matches the row. | `tests/game/weapons-xp-kill/award.test.ts::display_kill_xp` (planned) |
| T-1003 | GAME-WEAPONS-KILL-XP-R003 | Unit | Exercise the behaviour of: Accumulate weapon XP. | The case passes and the game state matches the row. | `tests/game/weapons-xp-kill/accumulate.test.ts::accumulate_weapon_xp` (planned) |
