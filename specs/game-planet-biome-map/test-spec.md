# GAME-PLANET-BIOME-MAP — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-PLANET-BIOME-MAP-R001 | Unit | Exercise the behaviour of: Generate planet-biome-map data. | The case passes and the game state matches the row. | `tests/game/planet-biome-map/generate-planet-biome.test.ts::generate_planet_biome_map_data` (planned) |
| T-1002 | GAME-PLANET-BIOME-MAP-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/planet-biome-map/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-PLANET-BIOME-MAP-R003 | Unit | Exercise the behaviour of: Store on planet. | The case passes and the game state matches the row. | `tests/game/planet-biome-map/store-planet.test.ts::store_on_planet` (planned) |
| T-1004 | GAME-PLANET-BIOME-MAP-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/planet-biome-map/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-PLANET-BIOME-MAP-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/planet-biome-map/handle-errors.test.ts::handle_errors` (planned) |
