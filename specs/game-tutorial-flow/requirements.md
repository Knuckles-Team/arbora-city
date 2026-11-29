# GAME-TUTORIAL-FLOW — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-TUTORIAL-FLOW-R001` | **Define tutorial step.** The game defines a tutorial step. Caller chain: `src/game/tutorial/index.ts` -> `src/game/tutorial/flow/index.ts` -> `src/game/tutorial/flow/define.ts` -> `defineStep()`. Shape: `src/game/tutorial/flow/define.ts`, `src/game/tutorial/flow/index.ts` exports `defineStep`, `getDefinedSteps`, `getStep`, `clearSteps`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/tutorial-flow/define.test.ts::define_tutorial_step` (planned, unit): the row holds when this case passes. |
| `GAME-TUTORIAL-FLOW-R002` | **Progress tutorial step.** The game progresses the tutorial to the next step. Caller chain: `src/game/tutorial/index.ts` -> `src/game/tutorial/flow/index.ts` -> `src/game/tutorial/flow/progress.ts` -> `progressStep()`. Shape: `src/game/tutorial/flow/progress.ts` exports `progressStep`, `progressTo`, `canProgress`; it reuses `getTutorialState` from `src/game/tutorial/core/start.ts`. Depends: none. | `tests/game/tutorial-flow/progress.test.ts::progress_tutorial_step` (planned, unit): the row holds when this case passes. |
| `GAME-TUTORIAL-FLOW-R003` | **Branch tutorial.** The game branches the tutorial based on player action. Caller chain: `src/game/tutorial/index.ts` -> `src/game/tutorial/flow/index.ts` -> `src/game/tutorial/flow/branch.ts` -> `registerBranch()`. Shape: `src/game/tutorial/flow/branch.ts`, `src/game/tutorial/flow/index.ts` exports `Branch`, `registerBranch`, `branchTo`, `getActiveBranch`, `clearBranch`; it holds the behaviour in one module and reuses no helper from another module. Depends: GAME-TUTORIAL-FLOW-R001, GAME-TUTORIAL-FLOW-R002. | `tests/game/tutorial-flow/branch.test.ts::branch_tutorial` (planned, unit): the row holds when this case passes. |
