# GAME-HUD-COMPASS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-COMPASS-R001 | Unit | Exercise the behaviour of: Render compass. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-COMPASS-R002 | Unit | Exercise the behaviour of: Show directions. | The case passes and the game state matches the row. | `tests/game/hud-compass/directions.test.ts::show_directions` (planned) |
| T-1003 | GAME-HUD-COMPASS-R003 | Unit | Exercise the behaviour of: Update heading. | The case passes and the game state matches the row. | `tests/game/hud-compass/heading.test.ts::update_heading` (planned) |
| T-1004 | GAME-HUD-COMPASS-R004 | Unit | Exercise the behaviour of: Show objective marker. | The case passes and the game state matches the row. | `tests/game/hud-compass/marker.test.ts::show_objective_marker` (planned) |
