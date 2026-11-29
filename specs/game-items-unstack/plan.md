# GAME-ITEMS-UNSTACK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Unstack system manages splitting item stacks. The system handles stack splitting into two stacks, split confirmation, and partial stack removal.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Items. Player inventory.
- **Storage**: In-memory item state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Split within one second.
- **Constraints**: Simple unstack at MVP.
- **Scale/Scope**: All stacks can be split.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/unstack/
├── split.ts            # Stack splitting (new)
├── confirm.ts          # Split confirmation (new)
├── remove.ts           # Stack removal (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Unstack must compile. Splitting must work.

## Production caller chain

Entry: `src/game/items/unstack/split.ts`. Used by items.

## Cross-repo seams

None.
