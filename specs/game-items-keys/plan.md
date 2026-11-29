# GAME-ITEMS-KEYS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Key system manages all keys in the game. The system handles key types, key pickup, door unlocking, and key usage.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. Building doors.
- **Storage**: In-memory key data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Key use within one hundred milliseconds.
- **Constraints**: Simple keys at MVP. No key duplication.
- **Scale/Scope**: Up to fifty key types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/keys/
├── define.ts             # Key definition (new)
├── pickup.ts             # Key pickup (new)
├── use.ts                # Key usage (new)
├── unlock.ts             # Door unlock (new)
├── check.ts              # Key check (new)
├── hud.ts                # Key HUD (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Keys must compile. Unlocks must work.

## Production caller chain

Entry: `src/game/items/keys/define.ts`. Used by building doors.

## Cross-repo seams

None.
