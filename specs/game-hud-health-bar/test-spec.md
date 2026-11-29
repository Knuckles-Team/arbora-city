# GAME-HUD-HEALTH — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-HEALTH-R001 | Unit | Exercise the behaviour of: Render health bar. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-HEALTH-R002 | Unit | Exercise the behaviour of: Update health bar value. | The case passes and the game state matches the row. | `tests/game/hud-health-bar/update.test.ts::update_health_bar_value` (planned) |
| T-1003 | GAME-HUD-HEALTH-R003 | Unit | Exercise the behaviour of: Change health bar color. | The case passes and the game state matches the row. | `tests/game/hud-health-bar/color.test.ts::change_health_bar_color` (planned) |
| T-1004 | GAME-HUD-HEALTH-R004 | Unit | Exercise the behaviour of: Animate health bar decrease. | The case passes and the game state matches the row. | `tests/game/hud-health-bar/decrease.test.ts::animate_health_bar_decrease` (planned) |
| T-1005 | GAME-HUD-HEALTH-R005 | Unit | Exercise the behaviour of: Pulse health bar. | The case passes and the game state matches the row. | `tests/game/hud-health-bar/pulse.test.ts::pulse_health_bar` (planned) |
| T-1006 | GAME-HUD-HEALTH-R006 | Unit | Exercise the behaviour of: Toggle health bar visibility. | The case passes and the game state matches the row. | `tests/game/hud-health-bar/toggle.test.ts::toggle_health_bar_visibility` (planned) |
