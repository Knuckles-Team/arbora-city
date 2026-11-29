# GAME-WEAPONS-JAM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEAPONS-JAM-R001 | Unit | Exercise the behaviour of: Check for jam. | The case passes and the game state matches the row. | `tests/game/weapons-jam/check.test.ts::check_for_jam` (planned) |
| T-1002 | GAME-WEAPONS-JAM-R002 | Unit | Exercise the behaviour of: Enter jam state. | The case passes and the game state matches the row. | `tests/game/weapons-jam/jam.test.ts::enter_jam_state` (planned) |
| T-1003 | GAME-WEAPONS-JAM-R003 | Unit | Exercise the behaviour of: Clear weapon jam. | The case passes and the game state matches the row. | `tests/game/weapons-jam/clear.test.ts::clear_weapon_jam` (planned) |
| T-1004 | GAME-WEAPONS-JAM-R004 | Unit | Exercise the behaviour of: Block fire when jammed. | The case passes and the game state matches the row. | `tests/game/weapons-jam/block.test.ts::block_fire_when_jammed` (planned) |
