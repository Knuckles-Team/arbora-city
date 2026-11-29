# GAME-HUD-OBJECTIVES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-OBJECTIVES-R001 | Unit | Exercise the behaviour of: Display objective text. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-OBJECTIVES-R002 | Unit | Exercise the behaviour of: Show objective progress. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-002.test.ts::Show objective progress renders progress for partial objective` |
| T-1003 | GAME-HUD-OBJECTIVES-R003 | Unit | Exercise the behaviour of: Show objective icon. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-003.test.ts::Show objective icon returns correct icon for combat type` |
| T-1004 | GAME-HUD-OBJECTIVES-R004 | Unit | Exercise the behaviour of: Mark objective complete. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-004.test.ts::Mark objective complete marks an objective as complete` |
| T-1005 | GAME-HUD-OBJECTIVES-R005 | Unit | Exercise the behaviour of: Reorder objectives. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-005.test.ts::Reorder objectives reorders objectives by order property` |
