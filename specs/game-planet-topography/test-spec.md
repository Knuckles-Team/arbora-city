# GAME-PLANET-TOPOGRAPHY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLANET-TOPOGRAPHY-R001 | Unit | Exercise the behaviour of: Generate planet-topography data. | The case passes and the game state matches the row. | `tests/game/planet-topography/generate-planet-topography.test.ts::generate_planet_topography_data` (planned) |
| T-1002 | GAME-PLANET-TOPOGRAPHY-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/planet-topography/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-PLANET-TOPOGRAPHY-R003 | Unit | Exercise the behaviour of: Store on planet. | The case passes and the game state matches the row. | `tests/game/planet-topography/store-planet.test.ts::store_on_planet` (planned) |
| T-1004 | GAME-PLANET-TOPOGRAPHY-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/planet-topography/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-PLANET-TOPOGRAPHY-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/planet-topography/handle-errors.test.ts::handle_errors` (planned) |
