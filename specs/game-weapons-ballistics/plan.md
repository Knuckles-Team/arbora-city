# GAME-WEAPONS-BALLISTICS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Ballistics system handles bullet physics for all weapon types. The system handles projectile motion, bullet drop, damage falloff, armor penetration, and ricochet.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: FPS shooting. Physics engine.
- **Storage**: In-memory ballistics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Ballistics calculation within one millisecond.
- **Constraints**: Simple physics model. No complex fluid dynamics.
- **Scale/Scope**: All weapon types share one ballistics engine.

## Project Structure

```
src/weapons/ballistics/
├── trajectory.ts         # Trajectory calculation (new)
├── drop.ts               # Bullet drop (new)
├── falloff.ts            # Damage falloff (new)
├── penetrate.ts          # Armor penetration (new)
├── ricochet.ts           # Ricochet (new)
├── velocity.ts           # Muzzle velocity (new)
├── wind.ts               # Wind drift (new)
├── spread.ts             # Bullet spread (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Ballistics must compile. Calculations must be fast.

## Production caller chain

Entry: `src/weapons/ballistics/trajectory.ts`. Called by FPS shooting.

## Cross-repo seams

None.
