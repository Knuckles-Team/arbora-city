# GAME-PLAYER-HEALTH-REGEN — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLAYER-HEALTH-REGEN-R001 | Unit | Exercise the behaviour of: Set regen rate. | The case passes and the game state matches the row. | `tests/game/player-health-regen/healthRegen.test.ts::set_regen_rate` (planned) |
| T-1002 | GAME-PLAYER-HEALTH-REGEN-R002 | Unit | Exercise the behaviour of: Start regen. | The case passes and the game state matches the row. | `tests/game/player-health-regen/healthRegen.test.ts::start_regen` (planned) |
| T-1003 | GAME-PLAYER-HEALTH-REGEN-R003 | Unit | Exercise the behaviour of: Pause regen on damage. | The case passes and the game state matches the row. | `tests/game/player-health-regen/healthRegen.test.ts::pause_regen_on_damage` (planned) |
| T-1004 | GAME-PLAYER-HEALTH-REGEN-R004 | Unit | Exercise the behaviour of: Increase regen. | The case passes and the game state matches the row. | `tests/game/player-health-regen/healthRegen.test.ts::increase_regen` (planned) |
