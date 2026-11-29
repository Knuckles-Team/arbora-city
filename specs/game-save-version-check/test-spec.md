# GAME-SAVE-VERSION-CHECK — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-SAVE-VERSION-CHECK-R001 | Unit | Exercise the behaviour of: Detect save version. | The case passes and the game state matches the row. | `tests/game/save-version-check/detect.test.ts::detect_save_version` (planned) |
| T-1002 | GAME-SAVE-VERSION-CHECK-R002 | Unit | Exercise the behaviour of: Handle version mismatch. | The case passes and the game state matches the row. | `tests/game/save-version-check/mismatch.test.ts::handle_version_mismatch` (planned) |
| T-1003 | GAME-SAVE-VERSION-CHECK-R003 | Unit | Exercise the behaviour of: Upgrade save version. | The case passes and the game state matches the row. | `tests/game/save-version-check/upgrade.test.ts::upgrade_save_version` (planned) |
