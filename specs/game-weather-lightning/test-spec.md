# GAME-WEATHER-LIGHTNING — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-WEATHER-LIGHTNING-R001 | Unit | Exercise the behaviour of: Generate a lightning strike. | The case passes and the game state matches the row. | `tests/game/weather/lightning.test.ts::Lightning strike should generate a lightning strike` |
| T-1002 | GAME-WEATHER-LIGHTNING-R002 | Unit | Exercise the behaviour of: Play thunder sound. | The case passes and the game state matches the row. | `tests/game/weather/lightning.test.ts::Thunder sound should play thunder after lightning` |
| T-1003 | GAME-WEATHER-LIGHTNING-R003 | Unit | Exercise the behaviour of: Flash the sky. | The case passes and the game state matches the row. | `tests/game/weather/lightning.test.ts::Sky flash should flash the sky` |
| T-1004 | GAME-WEATHER-LIGHTNING-R004 | Unit | Exercise the behaviour of: Ignite fire. | The case passes and the game state matches the row. | `tests/game/weather/lightning.test.ts::Fire ignition should ignite fire at strike location` |
| T-1005 | GAME-WEATHER-LIGHTNING-R005 | Unit | Exercise the behaviour of: Damage living entities. | The case passes and the game state matches the row. | `tests/game/weather/lightning.test.ts::Lightning damage should deal damage to entities` |
| T-1006 | GAME-WEATHER-LIGHTNING-R006 | Unit | Exercise the behaviour of: Lightning chain. | The case passes and the game state matches the row. | `tests/game/weather/lightning.test.ts::Lightning chain should chain lightning to nearby objects` |
