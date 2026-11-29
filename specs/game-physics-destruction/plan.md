# GAME-PHYSICS-DESTRUCTION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Destruction system manages destructible objects. The system handles object breakage, debris generation, structural damage, and object replacement.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics collisions. Explosive weapons.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Physics subsystem.
- **Performance Goals**: Destruction within one hundred milliseconds.
- **Constraints**: Simple breakage at MVP. No volumetric destruction.
- **Scale/Scope**: Up to two hundred destructible objects.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/physics/destruction/
├── define.ts             # Destruction definition (new)
├── damage.ts             # Object damage (new)
├── break.ts              # Object breakage (new)
├── debris.ts             # Debris generation (new)
├── replace.ts            # Object replacement (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Destruction must compile. Debris must be performant.

## Production caller chain

Entry: `src/game/physics/destruction/define.ts`. Destruction used by explosive weapons.

## Cross-repo seams

None.
