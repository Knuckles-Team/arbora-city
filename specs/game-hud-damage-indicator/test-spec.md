# GAME-HUD-DAMAGE-INDICATOR — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-HUD-DAMAGE-INDICATOR-R001 | Unit | Exercise the behaviour of: Show damage flash. | The case passes and the game state matches the row. | `tests/game/hud-objectives/test-001.test.ts::Display objective text renders objective text` |
| T-1002 | GAME-HUD-DAMAGE-INDICATOR-R002 | Unit | Exercise the behaviour of: Show direction indicator. | The case passes and the game state matches the row. | `tests/game/hud-damage-indicator/direction.test.ts::show_direction_indicator` (planned) |
| T-1003 | GAME-HUD-DAMAGE-INDICATOR-R003 | Unit | Exercise the behaviour of: Update health bar. | The case passes and the game state matches the row. | `tests/game/hud-damage-indicator/health.test.ts::update_health_bar` (planned) |
| T-1004 | GAME-HUD-DAMAGE-INDICATOR-R004 | Unit | Exercise the behaviour of: Screen pulse on hit. | The case passes and the game state matches the row. | `tests/game/hud-damage-indicator/pulse.test.ts::screen_pulse_on_hit` (planned) |
