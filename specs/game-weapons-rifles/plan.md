# GAME-WEAPONS-RIFLES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Rifle system manages all assault rifle-type weapons. The system handles rifle damage, fire rate, magazine capacity, range, and attachments.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. FPS shooting.
- **Storage**: In-memory weapon definitions.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Rifle fire response within one hundred milliseconds.
- **Constraints**: Simple ballistics model.
- **Scale/Scope**: Up to twenty rifle types.

## Project Structure

```
src/weapons/rifles/
├── define.ts             # Rifle definition (new)
├── switch.ts             # Rifle switch (new)
├── fire.ts               # Rifle fire (new)
├── reload.ts             # Rifle reload (new)
├── attachments.ts        # Rifle attachments (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Rifles must compile. Ballistics must be deterministic.

## Production caller chain

Entry: `src/weapons/rifles/define.ts`. Weapon definitions used by FPS shooting.

## Cross-repo seams

None.
