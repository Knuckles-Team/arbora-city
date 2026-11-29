# GAME-NPC — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-NPC-R001` | **Core functionality operates correctly.** The system performs the core operation. Caller chain: `src/game/npc/npc/index.ts` -> `src/game/npc/npc/base-types.ts`. Shape: `src/game/npc/npc/base-types.ts` exports `NpcId`, `NpcName`, `Vec3`, `TilePos`, `FacingAngle`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/npc/base-types.test.ts::core_functionality_operates_correctly` (planned, unit): the row holds when this case passes. |
| `GAME-NPC-R002` | **Input validation rejects invalid data.** The system validates all inputs. Caller chain: `src/game/npc/npc/index.ts` -> `src/game/npc/npc/input-validation-rejects.ts` (planned). Shape: `src/game/npc/npc/input-validation-rejects.ts` (planned); it exports one function for this row, `input_validation_rejects_invalid_data`, and reuses the shared helpers in `src/game/npc/npc/` that exist when the owning change lands. Depends: none. | `tests/game/npc/input-validation-rejects.test.ts::input_validation_rejects_invalid_data` (planned, unit): the row holds when this case passes. |
| `GAME-NPC-R003` | **Error handling returns appropriate errors.** The system handles errors gracefully. Caller chain: `src/game/npc/npc/index.ts` -> `src/game/npc/npc/error-handling-returns.ts` (planned). Shape: `src/game/npc/npc/error-handling-returns.ts` (planned); it exports one function for this row, `error_handling_returns_appropriate_error`, and reuses the shared helpers in `src/game/npc/npc/` that exist when the owning change lands. Depends: none. | `tests/game/npc/error-handling-returns.test.ts::error_handling_returns_appropriate_errors` (planned, unit): the row holds when this case passes. |
