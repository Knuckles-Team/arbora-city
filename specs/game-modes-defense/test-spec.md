# GAME-MODES-DEFENSE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODES-DEFENSE-R001 | Unit | Exercise the behaviour of: Start defense mode. | The case passes and the game state matches the row. | `tests/game/modes-defense/index.test.ts::start_defense_mode` (planned) |
| T-1002 | GAME-MODES-DEFENSE-R002 | Unit | Exercise the behaviour of: Define base. | The case passes and the game state matches the row. | `tests/game/modes-defense/base.test.ts::define_base` (planned) |
| T-1003 | GAME-MODES-DEFENSE-R003 | Unit | Exercise the behaviour of: Spawn enemy wave. | The case passes and the game state matches the row. | `tests/game/modes-defense/wave.test.ts::spawn_enemy_wave` (planned) |
| T-1004 | GAME-MODES-DEFENSE-R004 | Unit | Exercise the behaviour of: Deploy turrets. | The case passes and the game state matches the row. | `tests/game/modes-defense/turret.test.ts::deploy_turrets` (planned) |
| T-1005 | GAME-MODES-DEFENSE-R005 | Unit | Exercise the behaviour of: Track base health. | The case passes and the game state matches the row. | `tests/game/modes-defense/health.test.ts::track_base_health` (planned) |
| T-1006 | GAME-MODES-DEFENSE-R006 | Unit | Exercise the behaviour of: End defense mode. | The case passes and the game state matches the row. | `tests/game/modes-defense/end.test.ts::end_defense_mode` (planned) |
