# GAME-PHYSICS-GRAVITY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Gravity system manages gravity and velocity. The system handles gravitational force, velocity integration, kinematic movement, and drag.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics collisions.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Physics update within one millisecond.
- **Constraints**: Simple Euler integration at MVP. No Verlet integration.
- **Scale/Scope**: All physics bodies share one gravity.

## Project Structure

```
src/physics/gravity/
├── apply.ts              # Gravity application (new)
├── integrate.ts          # Velocity integration (new)
├── drag.ts               # Drag application (new)
├── move.ts               # Kinematic movement (new)
├── bounce.ts             # Bouncing (new)
├── zero.ts               # Zero gravity (new)
├── weight.ts             # Weight simulation (new)
├── force.ts              # Force application (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Physics must compile. Integration must be stable.

## Production caller chain

Entry: `src/physics/gravity/apply.ts`. Physics system used by game mechanics.

## Cross-repo seams

None.
