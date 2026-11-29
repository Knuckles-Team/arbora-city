# GAME-SAVE-CONFLICTS — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-SAVE-CONFLICTS-R001` | **Detect save conflict.** The game detects a conflict between local and cloud save. Caller chain: `src/game/save/index.ts` -> `src/game/save/conflicts/index.ts` -> `src/game/save/conflicts/detect.ts` -> `detectConflict()`. Shape: `src/game/save/conflicts/detect.ts` exports `detectConflict`, `hasConflict`, `getConflict`, `getAllConflicts`, `clearConflicts`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/save-conflicts/detect.test.ts::detect_save_conflict` (planned, unit): the row holds when this case passes. |
| `GAME-SAVE-CONFLICTS-R002` | **Resolve save conflict.** The game resolves a save conflict using selected strategy. Caller chain: `src/game/save/index.ts` -> `src/game/save/conflicts/index.ts` -> `src/game/save/conflicts/resolve.ts` -> `resolveConflict()`. Shape: `src/game/save/conflicts/resolve.ts` exports `resolveConflict`, `resolveByVersion`; it reuses `getConflict` from `src/game/save/conflicts/detect.ts`. Depends: GAME-SAVE-CONFLICTS-R001. | `tests/game/save-conflicts/resolve.test.ts::resolve_save_conflict` (planned, unit): the row holds when this case passes. |
| `GAME-SAVE-CONFLICTS-R003` | **Log save conflict.** The game logs a save conflict for debugging. Caller chain: `src/game/save/index.ts` -> `src/game/save/conflicts/index.ts` -> `src/game/save/conflicts/log.ts` -> `logConflict()`. Shape: `src/game/save/conflicts/log.ts` exports `logConflict`, `getConflictLog`, `getConflictLogForSlot`, `getUnresolvedConflicts`, `clearConflictLog`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/save-conflicts/log.test.ts::log_save_conflict` (planned, unit): the row holds when this case passes. |
