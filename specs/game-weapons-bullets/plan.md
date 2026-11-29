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

## Project Structure

```
src/weapons/bullets/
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

Entry: `src/weapons/bullets/define.ts`. Used by ballistics.

## Cross-repo seams

None.
