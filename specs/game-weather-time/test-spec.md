# GAME-WEATHER-TIME — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-TIME-R001 | Unit | Exercise the behaviour of: Progress day-night cycle. | The case passes and the game state matches the row. | `tests/game/weather/time.test.ts::Day-night cycle should progress time` |
| T-1002 | GAME-WEATHER-TIME-R002 | Unit | Exercise the behaviour of: Render sunrise. | The case passes and the game state matches the row. | `tests/game/weather/time.test.ts::Sunrise should provide sunrise color` |
| T-1003 | GAME-WEATHER-TIME-R003 | Unit | Exercise the behaviour of: Render sunset. | The case passes and the game state matches the row. | `tests/game/weather/time.test.ts::Sunset should provide sunset color` |
| T-1004 | GAME-WEATHER-TIME-R004 | Unit | Exercise the behaviour of: Adjust ambient light. | The case passes and the game state matches the row. | `tests/game/weather/time.test.ts::Ambient light should adjust ambient light` |
| T-1005 | GAME-WEATHER-TIME-R005 | Unit | Exercise the behaviour of: Adjust sun position. | The case passes and the game state matches the row. | `tests/game/weather/time.test.ts::Ambient light should adjust ambient light` |
| T-1006 | GAME-WEATHER-TIME-R006 | Unit | Exercise the behaviour of: Enable night vision. | The case passes and the game state matches the row. | `tests/game/weather/time.test.ts::Night vision should enable night vision at night` |
| T-1007 | GAME-WEATHER-TIME-R007 | Unit | Exercise the behaviour of: Moon phase tracking. | The case passes and the game state matches the row. | `tests/game/weather/time.test.ts::Moon phase should track moon phases` |
| T-1008 | GAME-WEATHER-TIME-R008 | Unit | Exercise the behaviour of: Time-based NPC behavior. | The case passes and the game state matches the row. | `tests/game/weather/time.test.ts::Day-night cycle should progress time` |
