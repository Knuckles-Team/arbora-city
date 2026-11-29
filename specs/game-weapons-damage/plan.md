# GAME-WEAPONS-DAMAGE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Damage system manages all damage types, health, armor, hit zones, and death for all entities. The system handles damage calculation, health reduction, armor mitigation, and death state.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: FPS shooting. Physics engine.
- **Storage**: In-memory entity state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Combat subsystem.
- **Performance Goals**: Damage application within one millisecond.
- **Constraints**: Simple hit zone system at MVP. No skeletal animation.
- **Scale/Scope**: All entities have health and armor.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/damage/
├── apply.ts              # Damage application (new)
├── health.ts             # Health reduction (new)
├── armor.ts              # Armor mitigation (new)
├── hitzone.ts            # Hit zone multiplier (new)
├── death.ts              # Death trigger (new)
├── source.ts             # Damage source (new)
├── types.ts              # Damage types (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Damage must compile. Health system must be consistent.

## Production caller chain

Entry: `src/game/weapons/damage/apply.ts`. Called by FPS shooting.

## Cross-repo seams

None.
