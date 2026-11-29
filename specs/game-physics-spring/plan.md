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

## Project Structure

```
src/physics/spring/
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

Entry: `src/physics/spring/create.ts`. Used by physics engine.

## Cross-repo seams

None.
