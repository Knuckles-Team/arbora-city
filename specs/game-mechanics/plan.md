# GAME-MECHANICS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The game mechanics module tracks the wanted level, spawns police and fleeing civilians, handles vehicle entry and driving, and provides a mission framework. The wanted level is a state machine that rises on hostile actions and decays over time. Police units are NPC models that spawn at the player position. Civilians switch to a flee state when the wanted level is at or above one.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Citizen data from `GAME-SIMULATION-R005`. Raycast results from `GAME-FPS-R005`.
- **Storage**: In-memory state. Wanted level, police positions, civilian states, and mission progress are all in memory.
- **Testing**: Vitest contract tests for each mechanic subsystem.
- **Target Platform**: Web Worker (shared with simulation).
- **Project Type**: Game logic subsystem.
- **Performance Goals**: Each mechanic runs under five milliseconds per tick.
- **Constraints**: No external AI library. Police use simple direction-based movement toward the player.
- **Scale/Scope**: Up to five police units. Up to ten thousand fleeing civilians. Up to ten active missions.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/mechanics/wanted.ts
src/game/mechanics/hostile.ts
src/game/mechanics/npcs.ts
src/game/mechanics/flee.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/mechanics/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/mechanics/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/mechanics/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/types/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Each mechanics module must have a corresponding test file. Modules must not import rendering code. The wanted level and mission state are exposed through a readonly interface to the UI module.

## Production caller chain

Entry: `src/game/mechanics/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-MECHANICS-R001` runs in `src/game/mechanics/wanted.ts`.

## Cross-repo seams

None. This spec is self-contained within the game repository.
