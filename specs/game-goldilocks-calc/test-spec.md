# GAME-GOLDILOCKS-CALC — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-GOLDILOCKS-CALC-R001 | Unit | Exercise the behaviour of: Generate input data. | The case passes and the game state matches the row. | `tests/game/goldilocks-calc/generate-input-data.test.ts::generate_input_data` (planned) |
| T-1002 | GAME-GOLDILOCKS-CALC-R002 | Unit | Exercise the behaviour of: Perform calculation. | The case passes and the game state matches the row. | `tests/game/goldilocks-calc/perform-calculation.test.ts::perform_calculation` (planned) |
| T-1003 | GAME-GOLDILOCKS-CALC-R003 | Unit | Exercise the behaviour of: Validate result. | The case passes and the game state matches the row. | `tests/game/goldilocks-calc/validate-result.test.ts::validate_result` (planned) |
| T-1004 | GAME-GOLDILOCKS-CALC-R004 | Unit | Exercise the behaviour of: Store result. | The case passes and the game state matches the row. | `tests/game/goldilocks-calc/store-result.test.ts::store_result` (planned) |
| T-1005 | GAME-GOLDILOCKS-CALC-R005 | Unit | Exercise the behaviour of: Return result. | The case passes and the game state matches the row. | `tests/game/goldilocks-calc/return-result.test.ts::return_result` (planned) |
