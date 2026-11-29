# GAME-MODDING-VALIDATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-MODDING-VALIDATION-R001 | Unit | Exercise the behaviour of: Validate mod format. | The case passes and the game state matches the row. | `tests/game/modding-validation/format.test.ts::validate_mod_format` (planned) |
| T-1002 | GAME-MODDING-VALIDATION-R002 | Unit | Exercise the behaviour of: Check mod security. | The case passes and the game state matches the row. | `tests/game/modding-validation/security.test.ts::check_mod_security` (planned) |
| T-1003 | GAME-MODDING-VALIDATION-R003 | Unit | Exercise the behaviour of: Check mod version. | The case passes and the game state matches the row. | `tests/game/modding-validation/security.test.ts::check_mod_version` (planned) |
