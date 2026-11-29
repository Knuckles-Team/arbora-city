# GAME-WEATHER-PRECIPITATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-PRECIPITATION-R001 | Unit | Exercise the behaviour of: Generate rain particles. | The case passes and the game state matches the row. | `tests/game/weather/precipitation.test.ts::Rain particles should generate rain particles` |
| T-1002 | GAME-WEATHER-PRECIPITATION-R002 | Unit | Exercise the behaviour of: Generate snow particles. | The case passes and the game state matches the row. | `tests/game/weather/precipitation.test.ts::Snow particles should generate snow particles` |
| T-1003 | GAME-WEATHER-PRECIPITATION-R003 | Unit | Exercise the behaviour of: Apply particle physics. | The case passes and the game state matches the row. | `tests/game/weather/precipitation.test.ts::Particle physics should apply gravity to particles` |
| T-1004 | GAME-WEATHER-PRECIPITATION-R004 | Unit | Exercise the behaviour of: Render particles. | The case passes and the game state matches the row. | `tests/game/weather/precipitation.test.ts::Particle physics should apply gravity to particles` |
| T-1005 | GAME-WEATHER-PRECIPITATION-R005 | Unit | Exercise the behaviour of: Wet surface effect. | The case passes and the game state matches the row. | `tests/game/weather/precipitation.test.ts::Wet surface effect should apply wet surface effects` |
| T-1006 | GAME-WEATHER-PRECIPITATION-R006 | Unit | Exercise the behaviour of: Form puddles. | The case passes and the game state matches the row. | `tests/game/weather/precipitation.test.ts::Puddle formation should form puddles on low surfaces` |
| T-1007 | GAME-WEATHER-PRECIPITATION-R007 | Unit | Exercise the behaviour of: Snow accumulation. | The case passes and the game state matches the row. | `tests/game/weather/precipitation.test.ts::Snow particles should generate snow particles` |
| T-1008 | GAME-WEATHER-PRECIPITATION-R008 | Unit | Exercise the behaviour of: Particle collision. | The case passes and the game state matches the row. | `tests/game/weather/precipitation.test.ts::Particle collision should detect collisions` |
