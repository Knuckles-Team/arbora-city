# GAME-WEAPONS-ATTACHMENTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Attachment system manages all weapon attachments. The system handles attachment types, slot compatibility, stat modification, and visual changes.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. All weapon types.
- **Storage**: In-memory attachment data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Weapon subsystem.
- **Performance Goals**: Attachment equipping within one hundred milliseconds.
- **Constraints**: Attachment slots are weapon-type-specific.
- **Scale/Scope**: Up to fifty attachment types across all weapon types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/weapons/attachments/
├── define.ts             # Attachment definition (new)
├── equip.ts              # Attachment equipping (new)
├── unequip.ts            # Attachment removal (new)
├── compat.ts             # Compatibility check (new)
├── stats.ts              # Stat modification (new)
├── display.ts            # Attachment display (new)
├── swap.ts               # Attachment swap (new)
├── filter.ts             # Attachment filtering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Attachments must compile. Compatibility must be validated.

## Production caller chain

Entry: `src/game/weapons/attachments/define.ts`. Used by all weapon types.

## Cross-repo seams

None.
