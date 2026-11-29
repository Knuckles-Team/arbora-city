# GAME-WEAPONS-SHELL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Shell ejection system manages weapon shell casings. The system handles shell ejection on firing, shell casing physics, shell landing, and shell collection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Weapon damage. Physics engine.
- **Storage**: In-memory physics state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Shell ejection within one hundred milliseconds.
- **Constraints**: Simple shell at MVP. No complex casing ejection angles.
- **Scale/Scope**: All weapons eject shells.

## Project Structure

```
src/weapons/shell/
├── eject.ts              # Shell ejection (new)
├── physics.ts            # Shell physics (new)
├── land.ts               # Shell landing (new)
├── pickup.ts             # Shell pickup (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Shell must compile. Physics must work.

## Production caller chain

Entry: `src/weapons/shell/eject.ts`. Used by weapon damage.

## Cross-repo seams

None.
