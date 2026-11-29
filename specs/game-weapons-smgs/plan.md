# GAME-WEAPONS-SMGS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

SMG system manages all submachine gun-type weapons. The system handles SMG damage, fire rate, magazine capacity, mobility, and attachments.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. FPS shooting.
- **Storage**: In-memory weapon definitions.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: SMG fire response within one hundred milliseconds.
- **Constraints**: Simple ballistics model.
- **Scale/Scope**: Up to fifteen SMG types.

## Project Structure

```
src/weapons/smgs/
├── define.ts             # SMG definition (new)
├── switch.ts             # SMG switch (new)
├── fire.ts               # SMG fire (new)
├── reload.ts             # SMG reload (new)
├── attachments.ts        # SMG attachments (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

SMGs must compile. Ballistics must be deterministic.

## Production caller chain

Entry: `src/weapons/smgs/define.ts`. Weapon definitions used by FPS shooting.

## Cross-repo seams

None.
