# GAME-PHYSICS-RAGDOLL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Ragdoll system manages character ragdoll physics on death. The system handles ragdoll activation, joint limits, ragdoll movement, and ragdoll stabilization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics collisions. Damage system. Character animations.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Ragdoll activation within one hundred milliseconds.
- **Constraints**: Simple joint model at MVP. No full physics bodies.
- **Scale/Scope**: All characters have ragdoll.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/physics/ragdoll/
├── activate.ts           # Ragdoll activation (new)
├── limits.ts             # Joint limits (new)
├── forces.ts             # Ragdoll forces (new)
├── stabilize.ts          # Ragdoll stabilization (new)
├── deactivate.ts         # Ragdoll deactivation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Ragdoll must compile. Joints must be stable.

## Production caller chain

Entry: `src/game/physics/ragdoll/activate.ts`. Ragdoll used by damage system.

## Cross-repo seams

None.
