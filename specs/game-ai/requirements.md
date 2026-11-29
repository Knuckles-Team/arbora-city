# GAME-AI — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-AI-R001` | **Core functionality operates correctly.** The system performs the core operation. Caller chain: `src/game/ai/index.ts` -> `src/game/ai/core-functionality-operates.ts` (planned). Shape: `src/game/ai/core-functionality-operates.ts` (planned); it exports one function for this row, `core_functionality_operates_correctly`, and reuses the shared helpers in `src/game/ai/` that exist when the owning change lands. Depends: none. | `tests/game/ai/core-functionality-operates.test.ts::core_functionality_operates_correctly` (planned, unit): the row holds when this case passes. |
| `GAME-AI-R002` | **Input validation rejects invalid data.** The system validates all inputs. Caller chain: `src/game/ai/index.ts` -> `src/game/ai/input-validation-rejects.ts` (planned). Shape: `src/game/ai/input-validation-rejects.ts` (planned); it exports one function for this row, `input_validation_rejects_invalid_data`, and reuses the shared helpers in `src/game/ai/` that exist when the owning change lands. Depends: none. | `tests/game/ai/input-validation-rejects.test.ts::input_validation_rejects_invalid_data` (planned, unit): the row holds when this case passes. |
| `GAME-AI-R003` | **Error handling returns appropriate errors.** The system handles errors gracefully. Caller chain: `src/game/ai/index.ts` -> `src/game/ai/error-handling-returns.ts` (planned). Shape: `src/game/ai/error-handling-returns.ts` (planned); it exports one function for this row, `error_handling_returns_appropriate_error`, and reuses the shared helpers in `src/game/ai/` that exist when the owning change lands. Depends: none. | `tests/game/ai/error-handling-returns.test.ts::error_handling_returns_appropriate_errors` (planned, unit): the row holds when this case passes. |
