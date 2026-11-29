# GAME-PHYSICS-SPRING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Spring physics system manages spring-based physics. The system handles spring stiffness, spring damping, spring length, and spring force calculation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics gravity. Physics collisions.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Spring update within one frame.
- **Constraints**: Simple spring at MVP. No complex joint chains.
- **Scale/Scope**: Up to fifty active springs.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/physics/spring/
├── create.ts             # Spring creation (new)
├── stiffness.ts          # Stiffness setting (new)
├── damping.ts            # Damping setting (new)
├── force.ts              # Force calculation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Spring must compile. Physics must be stable.

## Production caller chain

Entry: `src/game/physics/spring/create.ts`. Used by physics engine.

## Cross-repo seams

None.
