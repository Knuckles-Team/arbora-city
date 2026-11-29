# GAME-HUD-MINIMAP-OBJECTIVES — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-MINIMAP-OBJECTIVES-R001 | Unit | Exercise the behaviour of: Place a waypoint. | The case passes and the game state matches the row. | `tests/game/hud-minimap-objectives/test-001.test.ts::Place a waypoint places a waypoint` |
| T-1002 | GAME-HUD-MINIMAP-OBJECTIVES-R002 | Unit | Exercise the behaviour of: Navigate to waypoint. | The case passes and the game state matches the row. | `tests/game/hud-minimap-objectives/test-002.test.ts::Navigate to waypoint navigates to waypoint` |
| T-1003 | GAME-HUD-MINIMAP-OBJECTIVES-R003 | Unit | Exercise the behaviour of: Show waypoint progress. | The case passes and the game state matches the row. | `tests/game/hud-minimap-objectives/test-003.test.ts::Show waypoint progress calculates progress` |
| T-1004 | GAME-HUD-MINIMAP-OBJECTIVES-R004 | Unit | Exercise the behaviour of: Remove waypoint. | The case passes and the game state matches the row. | `tests/game/hud-minimap-objectives/test-004.test.ts::Remove waypoint removes a waypoint` |
