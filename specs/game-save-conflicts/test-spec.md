# GAME-SAVE-CONFLICTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-CONFLICTS-R001 | Unit | Exercise the behaviour of: Detect save conflict. | The case passes and the game state matches the row. | `tests/game/save-conflicts/detect.test.ts::detect_save_conflict` (planned) |
| T-1002 | GAME-SAVE-CONFLICTS-R002 | Unit | Exercise the behaviour of: Resolve save conflict. | The case passes and the game state matches the row. | `tests/game/save-conflicts/resolve.test.ts::resolve_save_conflict` (planned) |
| T-1003 | GAME-SAVE-CONFLICTS-R003 | Unit | Exercise the behaviour of: Log save conflict. | The case passes and the game state matches the row. | `tests/game/save-conflicts/log.test.ts::log_save_conflict` (planned) |
