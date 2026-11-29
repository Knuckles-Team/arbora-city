# GAME-WEAPONS-TURRETS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Turret system manages turret-type weapons. The system handles turret types, turret deployment, turret rotation, and turret fire.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons damage. Player inventory.
- **Storage**: In-memory turret data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Turret response within one hundred milliseconds.
- **Constraints**: Simple turret at MVP. No complex AI.
- **Scale/Scope**: Up to ten turret types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/turrets/
├── deploy.ts             # Deployment (new)
├── aim.ts                # Aiming (new)
├── fire.ts               # Firing (new)
├── pickup.ts             # Pickup (new)
├── remove.ts             # Removal (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Turrets must compile. Aiming must work.

## Production caller chain

Entry: `src/game/weapons/turrets/deploy.ts`. Used by weapons system.

## Cross-repo seams

None.
