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

```
src/game/simulation/
├── city-map.ts           # Tile map creation (new)
├── terrain.ts            # Noise-based elevation (new)
├── roads.ts              # Grid road placement (new)
├── zones.ts              # Zone assignment (new)
├── citizens.ts           # Citizen pool and movement (new)
└── simulation-loop.ts    # Main tick function (new)
src/game/types/
└── tile.ts               # Tile type definition (new)
```

## Phase 1: Design

### Tile data layout

The tile map uses two typed arrays for maximum efficiency:
- `zones`: `Uint8Array(262144)` — one byte per tile. Values: zero = residential, one = commercial, two = industrial, three = road.
- `elevation`: `Float32Array(262144)` — four bytes per tile. Values: zero to ten.

Total memory: 262144 + 1048576 = 1310720 bytes (1.3 MB).

### Noise function

A simple value noise with a single octave. The function takes a tile index, computes a hash from the x and y coordinates, and returns a value in the range zero to ten. The hash uses a multiplicative approach to avoid floating point operations.

### Citizen structure

Each citizen is a struct with four fields packed into an array of four floats:
- `homeX`, `homeY`: The citizen's home tile coordinates.
- `workX`, `workY`: The citizen's work tile coordinates.

Current position starts at the home tile. Movement updates position to the work tile over multiple ticks.

### Movement algorithm

Manhattan movement along the grid:
1. Compute the difference between current position and destination.
2. Move one step along the axis with the larger difference.
3. If the target tile is a road, allow movement. If the target tile is not accessible (out of bounds), stop.

## Phase 2: Task approach

Tasks are ordered by dependency. The tile map infrastructure (R001, R001.1) must be created first. Then terrain (R002), roads (R003), and zones (R004) are independent and may run in parallel. Citizen creation (R005, R005.1) depends on all tile creation. Movement (R006, R006.1) depends on citizen creation.

## Complexity Tracking

None.

## Build contract

Each simulation module must have a corresponding test file under `tests/`. The simulation module must not import any WebGL or rendering code.

## Production caller chain

The entry point is `src/game/simulation/simulation-loop.ts`. The worker thread calls `simulateTick()` every one hundred milliseconds. The tick function calls `city-map.ts`, `terrain.ts`, `roads.ts`, `zones.ts`, and `citizens.ts` in order. The result is a state object that the worker sends to the main thread via the message port.

## Cross-repo seams

None. This spec is self-contained within the game repository.
