# GAME-PHYSICS-PARTICLE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Particle physics system manages individual particle physics. The system handles particle movement, particle collision detection, particle interaction, and particle lifecycle.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics collisions. Rendering particles.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Particle update within one frame.
- **Constraints**: Simple particle at MVP. No complex interactions.
- **Scale/Scope**: Up to fifty thousand particles.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/physics/particle/
├── position.ts           # Position update (new)
├── collision.ts          # Collision detection (new)
├── forces.ts             # Force application (new)
├── lifecycle.ts          # Lifecycle management (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Particle physics must compile. Performance must be high.

## Production caller chain

Entry: `src/game/physics/particle/position.ts`. Used by rendering particles.

## Cross-repo seams

None.
