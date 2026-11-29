# GAME-STAR-GENERATION — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-STAR-GENERATION-R001 | Unit | Exercise the behaviour of: Generate star-generation data. | The case passes and the game state matches the row. | `tests/game/star-generation/generate-star-generation.test.ts::generate_star_generation_data` (planned) |
| T-1002 | GAME-STAR-GENERATION-R002 | Unit | Exercise the behaviour of: Validate output. | The case passes and the game state matches the row. | `tests/game/star-generation/validate-output.test.ts::validate_output` (planned) |
| T-1003 | GAME-STAR-GENERATION-R003 | Unit | Exercise the behaviour of: Store on system. | The case passes and the game state matches the row. | `tests/game/star-generation/store-system.test.ts::store_on_system` (planned) |
| T-1004 | GAME-STAR-GENERATION-R004 | Unit | Exercise the behaviour of: Expose API. | The case passes and the game state matches the row. | `tests/game/star-generation/expose-api.test.ts::expose_api` (planned) |
| T-1005 | GAME-STAR-GENERATION-R005 | Unit | Exercise the behaviour of: Handle errors. | The case passes and the game state matches the row. | `tests/game/star-generation/handle-errors.test.ts::handle_errors` (planned) |
