# GAME-AI — Test specification

Governing spec: [spec.md](spec.md).

| Test ID | Requirement | Level | Setup and input | Expected observation | Evidence |
|---|---|---|---|---|---|
| T-1001 | GAME-AI-R001 | Unit | Exercise the behaviour of: Core functionality operates correctly. | The case passes and the game state matches the row. | `tests/game/ai/core-functionality-operates.test.ts::core_functionality_operates_correctly` (planned) |
| T-1002 | GAME-AI-R002 | Unit | Exercise the behaviour of: Input validation rejects invalid data. | The case passes and the game state matches the row. | `tests/game/ai/input-validation-rejects.test.ts::input_validation_rejects_invalid_data` (planned) |
| T-1003 | GAME-AI-R003 | Unit | Exercise the behaviour of: Error handling returns appropriate errors. | The case passes and the game state matches the row. | `tests/game/ai/error-handling-returns.test.ts::error_handling_returns_appropriate_errors` (planned) |
