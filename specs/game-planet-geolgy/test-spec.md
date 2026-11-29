# GAME-PLANET-GEOLGY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLANET-GEOLGY-R001 | Unit | Exercise the behaviour of: Generate planet-geolgy data. | The case passes and the game state matches the row. | `tests/game/planet-geolgy/generate-planet-geolgy.test.ts::generate_planet_geolgy_data` (planned) |
| T-1002 | GAME-PLANET-GEOLGY-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/planet-geolgy/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-PLANET-GEOLGY-R003 | Unit | Exercise the behaviour of: Store on planet. | The case passes and the game state matches the row. | `tests/game/planet-geolgy/store-planet.test.ts::store_on_planet` (planned) |
| T-1004 | GAME-PLANET-GEOLGY-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/planet-geolgy/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-PLANET-GEOLGY-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/planet-geolgy/handle-errors.test.ts::handle_errors` (planned) |
