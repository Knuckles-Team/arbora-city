# GAME-WEATHER-SYSTEM — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-SYSTEM-R001 | Unit | Exercise the behaviour of: Set clear weather. | The case passes and the game state matches the row. | `tests/game/weather/weather.test.ts::Clear weather should set clear weather` |
| T-1002 | GAME-WEATHER-SYSTEM-R002 | Unit | Exercise the behaviour of: Set cloudy weather. | The case passes and the game state matches the row. | `tests/game/weather/weather.test.ts::Cloudy weather should set cloudy weather` |
| T-1003 | GAME-WEATHER-SYSTEM-R003 | Unit | Exercise the behaviour of: Set rain weather. | The case passes and the game state matches the row. | `tests/game/weather/weather.test.ts::Rain weather should set rain weather` |
| T-1004 | GAME-WEATHER-SYSTEM-R004 | Unit | Exercise the behaviour of: Set snow weather. | The case passes and the game state matches the row. | `tests/game/weather/weather.test.ts::Snow weather should set snow weather` |
| T-1005 | GAME-WEATHER-SYSTEM-R005 | Unit | Exercise the behaviour of: Set fog weather. | The case passes and the game state matches the row. | `tests/game/weather/weather.test.ts::Clear weather should set clear weather` |
| T-1006 | GAME-WEATHER-SYSTEM-R006 | Unit | Exercise the behaviour of: Set storm weather. | The case passes and the game state matches the row. | `tests/game/weather/weather.test.ts::Storm weather should set storm weather` |
| T-1007 | GAME-WEATHER-SYSTEM-R007 | Unit | Exercise the behaviour of: Transition between weather. | The case passes and the game state matches the row. | `tests/game/weather/weather.test.ts::Weather transition should transition between weather types` |
| T-1008 | GAME-WEATHER-SYSTEM-R008 | Unit | Exercise the behaviour of: Random weather selection. | The case passes and the game state matches the row. | `tests/game/weather/weather.test.ts::Random weather should select random weather` |
| T-1009 | GAME-WEATHER-SYSTEM-R009 | Unit | Exercise the behaviour of: Weather impact on gameplay. | The case passes and the game state matches the row. | `tests/game/weather-system/impact.test.ts::weather_impact_on_gameplay` (planned) |
| T-1010 | GAME-WEATHER-SYSTEM-R010 | Unit | Exercise the behaviour of: Weather duration. | The case passes and the game state matches the row. | `tests/game/weather-system/duration.test.ts::weather_duration` (planned) |
