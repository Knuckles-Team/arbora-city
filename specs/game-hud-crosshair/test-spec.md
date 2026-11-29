# GAME-HUD-CROSSHAIR — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-CROSSHAIR-R001 | Unit | Exercise the behaviour of: Render crosshair. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-CROSSHAIR-R002 | Unit | Exercise the behaviour of: Change crosshair style. | The case passes and the game state matches the row. | `tests/game/hud-crosshair/style.test.ts::change_crosshair_style` (planned) |
| T-1003 | GAME-HUD-CROSSHAIR-R003 | Unit | Exercise the behaviour of: Adjust crosshair gap. | The case passes and the game state matches the row. | `tests/game/hud-crosshair/gap.test.ts::adjust_crosshair_gap` (planned) |
| T-1004 | GAME-HUD-CROSSHAIR-R004 | Unit | Exercise the behaviour of: Hide crosshair. | The case passes and the game state matches the row. | `tests/game/hud-crosshair/hide.test.ts::hide_crosshair` (planned) |
| T-1005 | GAME-HUD-CROSSHAIR-R005 | Unit | Exercise the behaviour of: Change crosshair on movement. | The case passes and the game state matches the row. | `tests/game/hud-crosshair/move.test.ts::change_crosshair_on_movement` (planned) |
