# GAME-UI-PAUSE-MENU — Requirements

Governing spec: [spec.md](spec.md).

Each row is one requirement. A child row `.n` is one verifiable part of its parent row. A row names the file it touches, its caller chain, its Shape sentence, the test that proves it as `path::name`, and its `Depends:` clause.

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-UI-PAUSE-MENU-R001` | **Trigger pause.** The game pauses the game and shows the pause menu. Caller chain: `src/game/ui/pause/index.ts`. Shape: `src/game/ui/pause/index.ts`, `src/game/ui/pause/trigger.ts`; it reuses `createPauseMenu` from `src/game/ui/pause/trigger.ts`. Depends: none. | `tests/game/ui-pause-menu/index.test.ts::trigger_pause` (planned, unit): the row holds when this case passes. |
| `GAME-UI-PAUSE-MENU-R002` | **Resume game.** The game resumes the game from pause. Caller chain: `src/game/ui/pause/index.ts`. Shape: `src/game/ui/pause/index.ts`, `src/game/ui/pause/resume.ts`; it reuses `createPauseMenu` from `src/game/ui/pause/trigger.ts`. Depends: GAME-UI-PAUSE-MENU-R001. | `tests/game/ui-pause-menu/index.test.ts::resume_game` (planned, unit): the row holds when this case passes. |
| `GAME-UI-PAUSE-MENU-R003` | **Save and quit.** The game saves the game and quits. Caller chain: `src/game/ui/pause/index.ts`. Shape: `src/game/ui/pause/index.ts`, `src/game/ui/pause/savequit.ts`; it reuses `createPauseMenu` from `src/game/ui/pause/trigger.ts`. Depends: GAME-UI-PAUSE-MENU-R001, GAME-UI-PAUSE-MENU-R002. | `tests/game/ui-pause-menu/index.test.ts::save_and_quit` (planned, unit): the row holds when this case passes. |
| `GAME-UI-PAUSE-MENU-R004` | **Quit to menu.** The game returns to the main menu from pause. Caller chain: `src/game/ui/pause/index.ts`. Shape: `src/game/ui/pause/index.ts`, `src/game/ui/pause/quitmenu.ts`; it reuses `createPauseMenu` from `src/game/ui/pause/trigger.ts`. Depends: GAME-UI-PAUSE-MENU-R001, GAME-UI-PAUSE-MENU-R002, GAME-UI-PAUSE-MENU-R003. | `tests/game/ui-pause-menu/index.test.ts::quit_to_menu` (planned, unit): the row holds when this case passes. |
| `GAME-UI-PAUSE-MENU-R005` | **Open settings from pause.** The game opens settings from the pause menu. Caller chain: `src/game/ui/pause/index.ts`. Shape: `src/game/ui/pause/index.ts`, `src/game/ui/pause/settings.ts`; it reuses `createPauseMenu` from `src/game/ui/pause/trigger.ts`. Depends: GAME-UI-PAUSE-MENU-R001, GAME-UI-PAUSE-MENU-R002, GAME-UI-PAUSE-MENU-R003, GAME-UI-PAUSE-MENU-R004. | `tests/game/ui-pause-menu/index.test.ts::open_settings_from_pause` (planned, unit): the row holds when this case passes. |
