# GAME-PHYSICS-COLLISIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Collision system manages all collision detection and response. The system handles sphere, box, and capsule collision shapes, collision pairs, and collision callbacks.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Game mechanics. Rendering engine.
- **Storage**: In-memory collision state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Collision detection within one millisecond.
- **Constraints**: Simple AABB and sphere collisions at MVP. No complex mesh collisions.
- **Scale/Scope**: Up to five thousand collision pairs.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/physics/collisions/
├── create.ts             # Collision creation (new)
├── detect.ts             # Collision detection (new)
├── resolve.ts            # Collision resolution (new)
├── raycast.ts            # Raycast (new)
├── callback.ts           # Collision callback (new)
├── ignore.ts             # Ignore pairs (new)
├── query.ts              # Overlap query (new)
├── transform.ts          # Collision transform (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Collisions must compile. Detection must be fast.

## Production caller chain

Entry: `src/game/physics/collisions/create.ts`. Collision system used by game mechanics.

## Cross-repo seams

None.
