# GAME-PLATFORM — Game engine overview and build system

Owner: game. Cross-repo IDs: none.
Public provenance: none.

## Delivery mapping

Component: Game Engine
Extends: none.
References: [GAME-SIMULATION](city-simulation/spec.md), [GAME-FPS](fps-gameplay/spec.md), [GAME-MECHANICS](game-mechanics/spec.md), [GAME-AUDIO](audio/spec.md), [GAME-UI](ui/spec.md), [GAME-PIPELINE](pipeline/spec.md)

## User Scenarios & Testing

### User Story 1 - Launch the game in a browser (Priority: P1)

The player opens the game URL in a modern browser. The game loads the engine. The player sees the main menu.

**Acceptance Scenarios**:

1. **Given** the game is deployed, **When** the player opens the URL, **Then** the menu renders within three seconds.

### User Story 2 - The game runs at sixty frames per second (Priority: P1)

The engine renders the city, the player, and the NPCs at sixty frames per second on a mid-range laptop.

**Acceptance Scenarios**:

1. **Given** a populated city, **When** the player walks through the city, **Then** the frame rate stays at or above thirty frames per second.

### Edge Cases

- When `!result.ok` is true, `bootstrap.ts` takes the early exit `throw new Error(result.error.error)` and goes no further (R001).
- When `!result.ok` is true, `module-loader.ts` takes the early exit `return result` and goes no further (R001).
- When `!result.ok` is true, `bootstrap.ts` takes the early exit `throw new Error(result.error.error)` and goes no further (R001.1).
- When `!result.ok` is true, `module-loader.ts` takes the early exit `return result` and goes no further (R001.1).

## Requirements

- **FR-001**: The game loads in a browser without any plugin or installer. Rows: `GAME-PLATFORM-R001`.
- **FR-002**: The game runs the simulation loop and the render loop as separate threads. Rows: `GAME-PLATFORM-R002`.
- **FR-003**: The engine renders the 3D city, the player model, and the NPC models with lighting. Rows: `GAME-PLATFORM-R003`.

## Success Criteria

- **SC-001**: A player opens the URL and sees the menu within three seconds. Rows: `GAME-PLATFORM-R001.1`.
- **SC-002**: The simulation and render loops run in separate threads. Rows: `GAME-PLATFORM-R002.1`.
- **SC-003**: The frame rate stays at or above thirty frames per second in a populated city. Rows: `GAME-PLATFORM-R003.1`.

## Assumptions

- The player uses a modern browser that supports WebGPU or WebGL 2.
- The player has a GPU that supports the graphics tier required by the renderer.

## Why a new spec

No existing spec owns the game engine overview, the tech stack, the build pipeline, or the overall architecture of this product. Each subsystem spec owns its own domain. This spec owns the glue that holds them together.

## Scope and interfaces

Play. This spec is game play only and binds to no ecosystem row.

Owned behavior: the engine bootstrap, the module loading, the thread orchestration, the build pipeline configuration, and the distribution packaging.
Dependencies: `GAME-SIMULATION` provides the tile map and simulation state. `GAME-FPS` provides the camera and input. `GAME-MECHANICS` provides the NPC and mission state.
Non-goals: rendering (covered by GAME-FPS), audio (covered by GAME-AUDIO), UI (covered by GAME-UI).

## Traceability

| Label | Rows | Design section | Test ID | Evidence |
|---|---|---|---|---|
| FR-001 | GAME-PLATFORM-R001 | Section 3 | T-001 |  |
| FR-002 | GAME-PLATFORM-R002 | Section 4 | T-002 |  |
| FR-003 | GAME-PLATFORM-R003 | Section 5 | T-003 |  |
