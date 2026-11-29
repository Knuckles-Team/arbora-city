# GAME-RENDERING-AA — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-RENDERING-AA-R001` | **Select AA type.** The game selects the anti-aliasing method. Caller chain: `src/game/rendering/anti-alias/index.ts` -> `src/game/rendering/anti-alias/type.ts` -> `getAAType()`. Shape: `src/game/rendering/anti-alias/type.ts` exports `AAType`, `AAType`, `AATypeConfig`, `getAAType`, `setAAType`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/rendering-anti-alias/type.test.ts::select_aa_type` (planned, unit): the row holds when this case passes. |
| `GAME-RENDERING-AA-R002` | **Apply AA.** The game applies anti-aliasing to the rendered image. Caller chain: `src/game/rendering/anti-alias/index.ts` -> `src/game/rendering/anti-alias/apply.ts` -> `applyAA()`. Shape: `src/game/rendering/anti-alias/apply.ts` exports `applyAA`; it reuses `getAAType` from `src/game/rendering/anti-alias/type.ts`. Depends: GAME-RENDERING-AA-R001. | `tests/game/rendering-anti-alias/apply.test.ts::apply_aa` (planned, unit): the row holds when this case passes. |
| `GAME-RENDERING-AA-R003` | **Monitor AA performance.** The game monitors the performance impact of AA. Caller chain: `src/game/rendering/anti-alias/index.ts` -> `src/game/rendering/anti-alias/monitor.ts` -> `startFrame()`. Shape: `src/game/rendering/anti-alias/monitor.ts` exports `AAFramesStats`, `startFrame`, `getFrameStats`, `getAverageStats`, `getHitRate`; it reuses `getAAType` from `src/game/rendering/anti-alias/type.ts`. Depends: GAME-RENDERING-AA-R001. | `tests/game/rendering-anti-alias/monitor.test.ts::monitor_aa_performance` (planned, unit): the row holds when this case passes. |
