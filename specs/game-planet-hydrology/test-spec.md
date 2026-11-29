# GAME-PLANET-HYDROLOGY — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLANET-HYDROLOGY-R001 | Unit | Exercise the behaviour of: Generate planet-hydrology data. | The case passes and the game state matches the row. | `tests/game/planet-hydrology/generate-planet-hydrology.test.ts::generate_planet_hydrology_data` (planned) |
| T-1002 | GAME-PLANET-HYDROLOGY-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/planet-hydrology/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-PLANET-HYDROLOGY-R003 | Unit | Exercise the behaviour of: Store on planet. | The case passes and the game state matches the row. | `tests/game/planet-hydrology/store-planet.test.ts::store_on_planet` (planned) |
| T-1004 | GAME-PLANET-HYDROLOGY-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/planet-hydrology/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-PLANET-HYDROLOGY-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/planet-hydrology/handle-errors.test.ts::handle_errors` (planned) |
