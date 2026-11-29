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

```
src/game/mechanics/
├── wanted.ts             # Wanted level state machine (new)
├── hostile.ts            # Civilian hit detection (new)
├── npcs.ts               # Police NPC spawn (new)
├── flee.ts               # Civilian flee state (new)
├── vehicle.ts            # Vehicle entry and exit (new)
├── vehicle-drive.ts      # Vehicle control (new)
├── missions.ts           # Mission and objective structs (new)
└── index.ts              # Public API re-exports (new)
```

## Phase 1: Design

### Wanted level state machine

The wanted level is an integer from zero to five. Two events change the level:
- `onCivilianHit`: increments by one, capped at five.
- `tick`: decrements the decay timer. When the timer reaches zero, resets to zero.

The decay timer counts down from three hundred seconds (five minutes) on each tick.

### Police spawn

When the wanted level rises above zero, the engine calls `spawnPolice(count)`. The count equals the current wanted level. Each police unit gets a position at the player's current tile. The police units are stored in an array and their positions are updated each tick by moving toward the player.

### Civilian flee state

Each citizen has a state field (from the simulation). The flee module sets the state to flee for all citizens within a fifty-tile radius of the player when the wanted level rises above zero. The simulation tick then moves fleeing citizens away from the player.

### Vehicle system

The vehicle entry check measures the distance between the player position and each vehicle's position. If any vehicle is within two tiles, the player enters it. The driving mode uses the same keyboard input as walk mode but applies acceleration and turn rate to the vehicle position instead of the camera position.

### Mission system

A mission is an array of objectives. Each objective has a description string, a check function that returns a boolean, and a completed flag. The game iterates over all active missions each tick and calls each objective's check function. When all objectives in a mission are completed, the mission is marked as done.

## Phase 2: Task approach

Tasks are ordered by dependency. The wanted level (R001, R001.1) is the root — all other mechanics depend on it. Hostile detection (R002) depends on the wanted level. Police spawn (R003) depends on both. Flee logic (R004, R004.1) depends on the wanted level. Vehicle entry (R005, R005.1) and driving (R006) are independent of the wanted system. Missions (R007) are independent of everything.

## Complexity Tracking

None.

## Build contract

Each mechanics module must have a corresponding test file. Modules must not import rendering code. The wanted level and mission state are exposed through a readonly interface to the UI module.

## Production caller chain

The entry point is `src/game/mechanics/index.ts`. It is called from the engine bootstrap (GAME-PLATFORM-R001). The bootstrap creates the wanted level system, the vehicle system, and the mission system. The simulation worker reads the wanted state each tick. The FPS module calls the hostile handler on raycast. The UI module reads the wanted state for the radar display.

## Cross-repo seams

None. This spec is self-contained within the game repository.
