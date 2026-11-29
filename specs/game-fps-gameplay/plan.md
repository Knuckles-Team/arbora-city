# GAME-FPS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The FPS module captures mouse input with the Pointer Lock API and translates keyboard and mouse events into camera movement and rotation. A separate raycast fires on click and reports hits against the tile map. A jump system applies gravity and ground detection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None. All input handling uses browser APIs directly.
- **Storage**: Input state (key pressed, mouse delta) in a mutable state object.
- **Testing**: Vitest contract tests against the movement and rotation functions.
- **Target Platform**: Web browser with Pointer Lock API support.
- **Project Type**: Input subsystem.
- **Performance Goals**: Input processing under one millisecond per frame.
- **Constraints**: No external input library. Use browser DOM events only.
- **Scale/Scope**: One player, one camera.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/input/
├── fps.ts              # Pointer lock, event setup (new)
├── movement.ts         # WASD delta movement (new)
├── rotation.ts         # Mouse rotation, pitch clamp (new)
├── sprint.ts           # Shift key toggle (new)
├── raycast.ts          # Terrain raycasting (new)
├── jump.ts             # Vertical velocity, gravity (new)
└── state.ts            # Shared input state (new)
```

## Phase 1: Design

### Input state object

A single mutable object holds all input state. This avoids passing state through deep call chains.

```typescript
interface InputState {
  keys: Map<string, boolean>;
  mouseDelta: { x: number; y: number };
  mouseLocked: boolean;
  cameraPos: { x: number; y: number; z: number };
  cameraYaw: number;
  cameraPitch: number;
  verticalVelocity: number;
  isGrounded: boolean;
}
```

### Raycasting

The raycast uses a simple line-to-terrain intersection. The ray origin is the camera position. The ray direction is the camera forward vector. The function steps along the ray and checks each tile's elevation. The first intersection is returned.

### Jump physics

Each frame the engine adds gravity to the vertical velocity and adds the velocity to the camera y position. When the camera y position drops below the ground elevation at the camera x and z position, the engine sets the camera y position to ground level, clears the vertical velocity, and marks the player as grounded.

## Phase 2: Task approach

Tasks are ordered by dependency. The pointer lock (R001) and the state object must be created first. Movement (R002), rotation (R003), sprint (R004), jump (R006), and raycast (R005) are independent and may run in parallel. Config wiring (R002.1, R001.1) is a child of the core input tasks.

## Complexity Tracking

None.

## Build contract

Each input module must have a corresponding test file. Input modules must not import rendering code. The input state is passed to the renderer and the simulation as a readonly snapshot.

## Production caller chain

The entry point is `src/game/input/fps.ts`. It is called from the engine bootstrap (GAME-PLATFORM-R001). The bootstrap registers event listeners that mutate the input state. The render loop reads the state to update the camera. The simulation reads the state to update the player model position.

## Cross-repo seams

None. This spec is self-contained within the game repository.
