# GAME-SERVER-MOTD — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SERVER-MOTD-R001 | Unit | Exercise the behaviour of: Display MOTD. | The case passes and the game state matches the row. | `tests/game/server-motd/index.test.ts::display_motd` (planned) |
| T-1002 | GAME-SERVER-MOTD-R002 | Unit | Exercise the behaviour of: Persist MOTD. | The case passes and the game state matches the row. | `tests/game/server-motd/index.test.ts::persist_motd` (planned) |
| T-1003 | GAME-SERVER-MOTD-R003 | Unit | Exercise the behaviour of: Rotate MOTD daily. | The case passes and the game state matches the row. | `tests/game/server-motd/index.test.ts::rotate_motd_daily` (planned) |
