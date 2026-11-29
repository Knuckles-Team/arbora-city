# GAME-WEATHER-IMPACT-GAME — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-IMPACT-GAME-R001 | Unit | Exercise the behaviour of: Reduce traction in rain. | The case passes and the game state matches the row. | `tests/game/weather-impact-gameplay/rain-traction.test.ts::reduce_traction_in_rain` (planned) |
| T-1002 | GAME-WEATHER-IMPACT-GAME-R002 | Unit | Exercise the behaviour of: Reduce visibility in fog. | The case passes and the game state matches the row. | `tests/game/weather-impact-gameplay/fog-vis.test.ts::reduce_visibility_in_fog` (planned) |
| T-1003 | GAME-WEATHER-IMPACT-GAME-R003 | Unit | Exercise the behaviour of: Slow movement in snow. | The case passes and the game state matches the row. | `tests/game/weather-impact-gameplay/snow-slow.test.ts::slow_movement_in_snow` (planned) |
| T-1004 | GAME-WEATHER-IMPACT-GAME-R004 | Unit | Exercise the behaviour of: Increase sound travel. | The case passes and the game state matches the row. | `tests/game/weather-impact-gameplay/rain-sound.test.ts::increase_sound_travel` (planned) |
| T-1005 | GAME-WEATHER-IMPACT-GAME-R005 | Unit | Exercise the behaviour of: Reduce gun range in rain. | The case passes and the game state matches the row. | `tests/game/weather-impact-gameplay/rain-gun.test.ts::reduce_gun_range_in_rain` (planned) |
