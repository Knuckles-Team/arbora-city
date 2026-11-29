# GAME-WEAPONS-BULLETS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Bullet type system manages different bullet types. The system handles bullet material definitions (FMJ, hollow point, tracer, incendiary), bullet effect definitions, and bullet type switching.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Ballistics. Damage system.
- **Storage**: In-memory bullet data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Bullet creation within one millisecond.
- **Constraints**: Simple bullet types at MVP. No complex material simulation.
- **Scale/Scope**: Up to ten bullet types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/bullets/
├── define.ts             # Bullet definition (new)
├── create.ts             # Projectile creation (new)
├── effect.ts             # Bullet effect (new)
├── switch.ts             # Type switching (new)
├── tracer.ts             # Tracer rendering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Bullets must compile. Effects must be visible.

## Production caller chain

Entry: `src/game/weapons/bullets/define.ts`. Used by ballistics.

## Cross-repo seams

None.
