# GAME-ENVIRONMENT-SKY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Sky system manages the sky rendering. The system handles skybox changes, sky colors based on time, sun position, and star rendering at night.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: World system. Rendering engine.
- **Storage**: In-memory sky state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: World subsystem.
- **Performance Goals**: Sky update within one frame.
- **Constraints**: Simple skybox at MVP. No dynamic sky generation.
- **Scale/Scope**: Sky changes with time of day.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/environment/sky/sky.ts
src/game/environment/sky/skybox.ts
src/game/environment/sky/colors.ts
src/game/environment/sky/sun.ts
src/game/environment/sky/stars.ts
src/game/environment/sky/clouds.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/environment/sky/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/environment/sky/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/environment/sky/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/environment/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Sky must compile. Transitions must be smooth.

## Production caller chain

Entry: `src/game/environment/sky/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-ENVIRONMENT-SKY-R001` runs in `src/game/environment/sky/sky.ts`.

## Cross-repo seams

None.
