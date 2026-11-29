# GAME-STAR-SYSTEM-ASTEROID-BELTS — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-STAR-SYSTEM-ASTEROID-BELTS-R001 | Unit | Exercise the behaviour of: Generate star-system-asteroid-belts data. | The case passes and the game state matches the row. | `tests/game/star-system-asteroid-belts/generate-star-system.test.ts::generate_star_system_asteroid_belts_data` (planned) |
| T-1002 | GAME-STAR-SYSTEM-ASTEROID-BELTS-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/star-system-asteroid-belts/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-STAR-SYSTEM-ASTEROID-BELTS-R003 | Unit | Exercise the behaviour of: Store on system. | The case passes and the game state matches the row. | `tests/game/star-system-asteroid-belts/store-system.test.ts::store_on_system` (planned) |
| T-1004 | GAME-STAR-SYSTEM-ASTEROID-BELTS-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/star-system-asteroid-belts/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-STAR-SYSTEM-ASTEROID-BELTS-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/star-system-asteroid-belts/handle-errors.test.ts::handle_errors` (planned) |
