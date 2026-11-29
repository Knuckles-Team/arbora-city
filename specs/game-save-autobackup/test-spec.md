# GAME-SAVE-AUTOBACKUP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-AUTOBACKUP-R001 | Unit | Exercise the behaviour of: Create auto backup. | The case passes and the game state matches the row. | `tests/game/save-autobackup/create.test.ts::create_auto_backup` (planned) |
| T-1002 | GAME-SAVE-AUTOBACKUP-R002 | Unit | Exercise the behaviour of: Schedule backup. | The case passes and the game state matches the row. | `tests/game/save-autobackup/schedule.test.ts::schedule_backup` (planned) |
| T-1003 | GAME-SAVE-AUTOBACKUP-R003 | Unit | Exercise the behaviour of: Enforce backup retention. | The case passes and the game state matches the row. | `tests/game/save-autobackup/retain.test.ts::enforce_backup_retention` (planned) |
