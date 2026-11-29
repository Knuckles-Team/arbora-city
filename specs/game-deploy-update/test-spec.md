# GAME-DEPLOY-UPDATE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-DEPLOY-UPDATE-R001 | Unit | Exercise the behaviour of: Check for updates. | The case passes and the game state matches the row. | `tests/game/deploy-update/check.test.ts::check_for_updates` (planned) |
| T-1002 | GAME-DEPLOY-UPDATE-R002 | Unit | Exercise the behaviour of: Download a patch. | The case passes and the game state matches the row. | `tests/game/deploy-update/download.test.ts::download_a_patch` (planned) |
| T-1003 | GAME-DEPLOY-UPDATE-R003 | Unit | Exercise the behaviour of: Apply a patch. | The case passes and the game state matches the row. | `tests/game/deploy-update/apply.test.ts::apply_a_patch` (planned) |
| T-1004 | GAME-DEPLOY-UPDATE-R004 | Unit | Exercise the behaviour of: Verify a patch. | The case passes and the game state matches the row. | `tests/game/deploy-update/index.test.ts::verify_a_patch` (planned) |
| T-1005 | GAME-DEPLOY-UPDATE-R005 | Unit | Exercise the behaviour of: Rollback a patch. | The case passes and the game state matches the row. | `tests/game/deploy-update/index.test.ts::rollback_a_patch` (planned) |
| T-1006 | GAME-DEPLOY-UPDATE-R006 | Unit | Exercise the behaviour of: Schedule updates. | The case passes and the game state matches the row. | `tests/game/deploy-update/index.test.ts::schedule_updates` (planned) |
