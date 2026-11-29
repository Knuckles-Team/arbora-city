# GAME-MODES-BATTLE-ROYALE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-BATTLE-ROYALE-R001 | Unit | Exercise the behaviour of: Start BR mode. | The case passes and the game state matches the row. | `tests/game/modes-br/index.test.ts::start_br_mode` (planned) |
| T-1002 | GAME-MODES-BATTLE-ROYALE-R002 | Unit | Exercise the behaviour of: Spawn zone. | The case passes and the game state matches the row. | `tests/game/modes-br/zone.test.ts::spawn_zone` (planned) |
| T-1003 | GAME-MODES-BATTLE-ROYALE-R003 | Unit | Exercise the behaviour of: Shrink zone. | The case passes and the game state matches the row. | `tests/game/modes-br/shrink.test.ts::shrink_zone` (planned) |
| T-1004 | GAME-MODES-BATTLE-ROYALE-R004 | Unit | Exercise the behaviour of: Damage outside zone. | The case passes and the game state matches the row. | `tests/game/modes-br/damage.test.ts::damage_outside_zone` (planned) |
| T-1005 | GAME-MODES-BATTLE-ROYALE-R005 | Unit | Exercise the behaviour of: Loot spawn. | The case passes and the game state matches the row. | `tests/game/modes-br/loot.test.ts::loot_spawn` (planned) |
| T-1006 | GAME-MODES-BATTLE-ROYALE-R006 | Unit | Exercise the behaviour of: Eliminate players. | The case passes and the game state matches the row. | `tests/game/modes-br/eliminate.test.ts::eliminate_players` (planned) |
| T-1007 | GAME-MODES-BATTLE-ROYALE-R007 | Unit | Exercise the behaviour of: End BR match. | The case passes and the game state matches the row. | `tests/game/modes-br/end.test.ts::end_br_match` (planned) |
| T-1008 | GAME-MODES-BATTLE-ROYALE-R008 | Unit | Exercise the behaviour of: Show BR countdown. | The case passes and the game state matches the row. | `tests/game/modes-br/countdown.test.ts::show_br_countdown` (planned) |
