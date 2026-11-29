# GAME-ENVIRONMENT-AO — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-ENVIRONMENT-AO-R001` | **Set AO type.** The game sets the ambient occlusion type. Caller chain: `src/game/environment/ao/index.ts` -> `src/game/environment/ao/type.ts` -> `getAOTypeController()`. Shape: `src/game/environment/ao/type.ts` exports `AOTypeController`, `getAOTypeController`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/environment-ao/type.test.ts::set_ao_type` (planned, unit): the row holds when this case passes. |
| `GAME-ENVIRONMENT-AO-R002` | **Set AO strength.** The game sets the ambient occlusion strength. Caller chain: `src/game/environment/ao/index.ts` -> `src/game/environment/ao/strength.ts` -> `setAOSTrength()`. Shape: `src/game/environment/ao/strength.ts` exports `setAOSTrength`, `getAOSTrength`, `clampAOSTrength`; it reuses `getAOTypeController` from `src/game/environment/ao/type.ts`. Depends: GAME-ENVIRONMENT-AO-R001. | `tests/game/environment-ao/strength.test.ts::set_ao_strength` (planned, unit): the row holds when this case passes. |
| `GAME-ENVIRONMENT-AO-R003` | **Update AO each frame.** The game updates AO every frame. Caller chain: `src/game/environment/ao/index.ts` -> `src/game/environment/ao/update.ts` -> `beginFrame()`. Shape: `src/game/environment/ao/update.ts` exports `beginFrame`, `updateAOFrame`, `isUpdatedThisFrame`; it reuses `getAOTypeController` from `src/game/environment/ao/type.ts`. Depends: GAME-ENVIRONMENT-AO-R001, GAME-ENVIRONMENT-AO-R002. | `tests/game/environment-ao/update.test.ts::update_ao_each_frame` (planned, unit): the row holds when this case passes. |
