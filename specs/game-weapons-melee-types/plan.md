# GAME-WEAPONS-MELEE-TYPES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Melee types system manages melee weapon variety. The system handles knife types, bat types, and other melee weapon definitions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Melee weapons.
- **Storage**: In-memory melee data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Melee response within one hundred milliseconds.
- **Constraints**: Simple types at MVP.
- **Scale/Scope**: Up to ten melee weapon types.

## Project Structure

```
src/weapons/melee/types/
├── knife.ts              # Knife (new)
├── bat.ts                # Bat (new)
├── pipe.ts               # Pipe (new)
├── fist.ts               # Fists (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Types must compile. Definitions must be correct.

## Production caller chain

Entry: `src/weapons/melee/types/knife.ts`. Used by melee weapons.

## Cross-repo seams

None.
