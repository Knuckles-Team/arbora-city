# GAME-WEAPONS-PICKUP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Weapon pickup system manages picking up weapons. The system handles proximity detection, pickup interaction prompt, inventory transfer, and pickup animation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapons. Player inventory.
- **Storage**: In-memory state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Pickup within one hundred milliseconds.
- **Constraints**: Simple pickup at MVP.
- **Scale/Scope**: All weapons can be picked up.

## Project Structure

```
src/weapons/pickup/
├── proximity.ts          # Proximity detection (new)
├── prompt.ts             # Pickup prompt (new)
├── transfer.ts           # Inventory transfer (new)
├── anim.ts               # Pickup animation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Pickup must compile. Proximity must work.

## Production caller chain

Entry: `src/weapons/pickup/proximity.ts`. Used by weapons.

## Cross-repo seams

None.
