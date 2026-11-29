# GAME-UI-LOADING — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-UI-LOADING-R001` | **Show loading screen.** The game shows the loading screen. Caller chain: `src/game/ui/loading/index.ts`. Shape: `src/game/ui/loading/index.ts`, `src/game/ui/loading/show.ts`; it reuses `createLoadingScreen` from `src/game/ui/loading/show.ts`. Depends: none. | `tests/game/ui-loading/index.test.ts::show_loading_screen` (planned, unit): the row holds when this case passes. |
| `GAME-UI-LOADING-R002` | **Update loading progress.** The game updates the loading progress bar. Caller chain: `src/game/ui/loading/index.ts`. Shape: `src/game/ui/loading/index.ts`, `src/game/ui/loading/progress.ts`; it reuses `createLoadingScreen` from `src/game/ui/loading/show.ts`. Depends: GAME-UI-LOADING-R001. | `tests/game/ui-loading/index.test.ts::update_loading_progress` (planned, unit): the row holds when this case passes. |
| `GAME-UI-LOADING-R003` | **Show loading tip.** The game shows a loading tip on the screen. Caller chain: `src/game/ui/loading/index.ts`. Shape: `src/game/ui/loading/index.ts`, `src/game/ui/loading/tip.ts`; it reuses `createLoadingScreen` from `src/game/ui/loading/show.ts`. Depends: GAME-UI-LOADING-R001, GAME-UI-LOADING-R002. | `tests/game/ui-loading/index.test.ts::show_loading_tip` (planned, unit): the row holds when this case passes. |
| `GAME-UI-LOADING-R004` | **Transition to game.** The game transitions from loading to game. Caller chain: `src/game/ui/loading/index.ts`. Shape: `src/game/ui/loading/index.ts`, `src/game/ui/loading/transition.ts`; it reuses `createLoadingScreen` from `src/game/ui/loading/show.ts`. Depends: GAME-UI-LOADING-R001, GAME-UI-LOADING-R002, GAME-UI-LOADING-R003. | `tests/game/ui-loading/index.test.ts::transition_to_game` (planned, unit): the row holds when this case passes. |
