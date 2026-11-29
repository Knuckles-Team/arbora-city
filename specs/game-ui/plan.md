# GAME-UI — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The UI module renders HTML overlays on top of the WebGL canvas. The main menu has start and settings buttons. The HUD displays wanted stars and mission text. The minimap shows a top-down view of the tile map. The settings panel has a volume slider and mute toggle.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None. The UI uses browser DOM APIs directly.
- **Storage**: DOM elements for all UI components.
- **Testing**: Vitest contract tests with JSDOM for HTML element verification.
- **Target Platform**: Web browser with DOM support.
- **Project Type**: UI subsystem.
- **Performance Goals**: Menu render within one hundred milliseconds. Star update within one frame.
- **Constraints**: No UI library. Use vanilla HTML and CSS.
- **Scale/Scope**: Five UI components. One active mission at a time.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/ui/dom.ts
src/game/ui/index.ts
src/game/ui/menu/main-menu.ts
src/game/ui/hud/stars.ts
src/game/ui/minimap/map.ts
src/game/ui/missions/text.ts
src/game/ui/settings/panel.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/ui/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/ui/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/ui/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward the modules of its own folder, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Each UI module must have a corresponding test file. UI modules must not import rendering code. The DOM elements are created once and updated on state changes.

## Production caller chain

Entry: `src/game/ui/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-UI-R001` runs in `src/game/ui/dom.ts`.

## Cross-repo seams

None. This spec is self-contained within the game repository.
