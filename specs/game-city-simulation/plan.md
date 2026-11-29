# GAME-SIMULATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The simulation module creates a 512 by 512 tile map with terrain, roads, and zones. It then initializes a pool of citizens with home and work tiles. The simulation loop advances citizen movement each tick along grid-aligned paths.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None for the tile map and citizen logic. Noise function is hand-written.
- **Storage**: In-memory typed arrays. The tile map is a single `Uint8Array` for zones and a `Float32Array` for elevation.
- **Testing**: Vitest contract tests against the simulation functions.
- **Target Platform**: Web Worker (via `GAME-PLATFORM-R002`).
- **Project Type**: Core game simulation.
- **Performance Goals**: Tile map creation under two hundred milliseconds. Citizen update for one thousand citizens under ten milliseconds per tick.
- **Constraints**: No pathfinding library. Citizens use Manhattan movement (axis-aligned only).
- **Scale/Scope**: 512 by 512 tile map. Up to ten thousand citizens.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/simulation/city-map.ts
src/game/types/tile.ts
src/game/simulation/terrain.ts
src/game/simulation/roads.ts
src/game/simulation/zones.ts
src/game/simulation/citizens.ts
src/game/types/citizen.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/simulation/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/simulation/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/simulation/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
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

Each simulation module must have a corresponding test file under `tests/`. The simulation module must not import any WebGL or rendering code.

## Production caller chain

Entry: `src/game/simulation/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-SIMULATION-R001` runs in `src/game/simulation/city-map.ts`.

## Cross-repo seams

None. This spec is self-contained within the game repository.
