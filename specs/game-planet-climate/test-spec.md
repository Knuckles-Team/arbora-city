# GAME-PLANET-CLIMATE — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLANET-CLIMATE-R001 | Unit | Exercise the behaviour of: Generate planet-climate data. | The case passes and the game state matches the row. | `tests/game/planet-climate/generate-planet-climate.test.ts::generate_planet_climate_data` (planned) |
| T-1002 | GAME-PLANET-CLIMATE-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/planet-climate/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-PLANET-CLIMATE-R003 | Unit | Exercise the behaviour of: Store on planet. | The case passes and the game state matches the row. | `tests/game/planet-climate/store-planet.test.ts::store_on_planet` (planned) |
| T-1004 | GAME-PLANET-CLIMATE-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/planet-climate/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-PLANET-CLIMATE-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/planet-climate/handle-errors.test.ts::handle_errors` (planned) |
