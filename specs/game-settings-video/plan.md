# GAME-SETTINGS-VIDEO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Video settings system manages all graphics options. The system handles quality presets, resolution selection, fullscreen mode, and individual graphics toggles.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering engine.
- **Storage**: Player preference storage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Settings subsystem.
- **Performance Goals**: Setting apply within one second.
- **Constraints**: Simple presets at MVP. No custom shader parameters.
- **Scale/Scope**: Up to five quality presets.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/settings/settings/video/index.ts
src/game/settings/settings/video/quality.ts
src/game/settings/settings/video/resolution.ts
src/game/settings/settings/video/fullscreen.ts
src/game/settings/settings/video/distance.ts
src/game/settings/settings/video/shadows.ts
src/game/settings/settings/video/aa.ts
src/game/settings/settings/video/save.ts
src/game/settings/settings/video/load.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/settings/settings/video/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/settings/settings/video/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/settings/settings/video/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

Settings must compile. Options must apply correctly.

## Production caller chain

Entry: `src/game/settings/settings/video/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-SETTINGS-VIDEO-R001` runs in `src/game/settings/settings/video/index.ts`.

## Cross-repo seams

None.
