# GAME-TUTORIAL-SKIP — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-TUTORIAL-SKIP-R001` | **Display skip option.** The game shows a skip tutorial option. Caller chain: `src/game/tutorial/index.ts` -> `src/game/tutorial/skip/index.ts` -> `src/game/tutorial/skip/display.ts` -> `shouldShowSkip()`. Shape: `src/game/tutorial/skip/display.ts`, `src/game/tutorial/skip/index.ts` exports `shouldShowSkip`, `getSkipText`, `isSkipAvailable`; it reuses `canSkip` from `src/game/tutorial/core/skip.ts`. Depends: none. | `tests/game/tutorial-skip/display.test.ts::display_skip_option` (planned, unit): the row holds when this case passes. |
| `GAME-TUTORIAL-SKIP-R002` | **Persist tutorial skip.** The game remembers that the player skipped the tutorial. Caller chain: `src/game/tutorial/index.ts` -> `src/game/tutorial/skip/index.ts` -> `src/game/tutorial/skip/persist.ts` -> `persistSkip()`. Shape: `src/game/tutorial/skip/persist.ts` exports `persistSkip`, `isSkipped`, `getSkipTimestamp`, `clearRecord`; it holds the behaviour in one module and reuses no helper from another module. Depends: none. | `tests/game/tutorial-skip/persist.test.ts::persist_tutorial_skip` (planned, unit): the row holds when this case passes. |
| `GAME-TUTORIAL-SKIP-R003` | **Restart tutorial.** The game allows restarting the tutorial. Caller chain: `src/game/tutorial/index.ts` -> `src/game/tutorial/skip/index.ts`. Shape: `src/game/tutorial/skip/index.ts`, `src/game/tutorial/skip/restart.ts`; it reuses `shouldShowSkip` from `src/game/tutorial/skip/display.ts`. Depends: GAME-TUTORIAL-SKIP-R001, GAME-TUTORIAL-SKIP-R002. | `tests/game/tutorial-skip/index.test.ts::restart_tutorial` (planned, unit): the row holds when this case passes. |
