# GAME-FPS-CONTROLS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

FPS controls provide first-person character movement. The system handles WASD input, sprinting, jumping, crouching, and collision detection with the game world.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Input system (GAME-INPUT). Physics engine (GAME-PHYSICS).
- **Storage**: In-memory position and velocity.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with WebGL2.
- **Project Type**: Player controller.
- **Performance Goals**: Movement response within one hundred milliseconds.
- **Constraints**: No complex physics at MVP. Simple AABB collision only.
- **Scale/Scope**: Up to one player character controlled at a time.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/fps/
├── movement.ts           # WASD input (new)
├── sprint.ts             # Sprint action (new)
├── jump.ts               # Jump action (new)
├── crouch.ts             # Crouch action (new)
├── look.ts               # Mouse look (new)
├── pointer.ts            # Pointer lock (new)
├── prone.ts              # Prone action (new)
├── gravity.ts            # Gravity (new)
├── collision.ts          # Collision detection (new)
├── slide.ts              # Slope sliding (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

FPS controls must compile. Movement must be smooth at 60 frames per second.

## Production caller chain

Entry: `src/fps/movement.ts`. Called from main thread game loop.

## Cross-repo seams

None.
