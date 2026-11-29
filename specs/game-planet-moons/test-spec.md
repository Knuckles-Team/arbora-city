# GAME-PLANET-MOONS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLANET-MOONS-R001 | Unit | Exercise the behaviour of: Generate planet-moons data. | The case passes and the game state matches the row. | `tests/game/planet-moons/generate-planet-moons.test.ts::generate_planet_moons_data` (planned) |
| T-1002 | GAME-PLANET-MOONS-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/planet-moons/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-PLANET-MOONS-R003 | Unit | Exercise the behaviour of: Store on planet. | The case passes and the game state matches the row. | `tests/game/planet-moons/store-planet.test.ts::store_on_planet` (planned) |
| T-1004 | GAME-PLANET-MOONS-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/planet-moons/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-PLANET-MOONS-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/planet-moons/handle-errors.test.ts::handle_errors` (planned) |
