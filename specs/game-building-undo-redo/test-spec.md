# GAME-BUILDING-UNDO-REDO — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-BUILDING-UNDO-REDO-R001 | Unit | Exercise the behaviour of: Record build actions. | The case passes and the game state matches the row. | `tests/game/building-undo-redo/record-build-actions.test.ts::record_build_actions` (planned) |
| T-1002 | GAME-BUILDING-UNDO-REDO-R002 | Unit | Exercise the behaviour of: Undo last action. | The case passes and the game state matches the row. | `tests/game/building-undo-redo/undo-last-action.test.ts::undo_last_action` (planned) |
| T-1003 | GAME-BUILDING-UNDO-REDO-R003 | Unit | Exercise the behaviour of: Redo previously undone action. | The case passes and the game state matches the row. | `tests/game/building-undo-redo/redo-previously-undone.test.ts::redo_previously_undone_action` (planned) |
| T-1004 | GAME-BUILDING-UNDO-REDO-R004 | Unit | Exercise the behaviour of: Maintain unlimited history. | The case passes and the game state matches the row. | `tests/game/building-undo-redo/maintain-unlimited-history.test.ts::maintain_unlimited_history` (planned) |
