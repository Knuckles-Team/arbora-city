# GAME-AI-COVER — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-COVER-R001 | Unit | Exercise the behaviour of: Detect cover positions. | The case passes and the game state matches the row. | `tests/game/ai-cover/cover.test.ts::detect_cover_positions` (planned) |
| T-1002 | GAME-AI-COVER-R002 | Unit | Exercise the behaviour of: Choose best cover. | The case passes and the game state matches the row. | `tests/game/ai-cover/select.test.ts::choose_best_cover` (planned) |
| T-1003 | GAME-AI-COVER-R003 | Unit | Exercise the behaviour of: Move to cover. | The case passes and the game state matches the row. | `tests/game/ai-cover/manage.test.ts::move_to_cover` (planned) |
| T-1004 | GAME-AI-COVER-R004 | Unit | Exercise the behaviour of: Leave cover. | The case passes and the game state matches the row. | `tests/game/ai-cover/leave.test.ts::leave_cover` (planned) |
| T-1005 | GAME-AI-COVER-R005 | Unit | Exercise the behaviour of: Re-evaluate cover. | The case passes and the game state matches the row. | `tests/game/ai-cover/re-eval.test.ts::re_evaluate_cover` (planned) |
