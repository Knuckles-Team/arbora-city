# GAME-ITEMS-USE-ANIM — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Item animation system manages item use animations. The system handles use animation definition, animation trigger on use, and animation cancellation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Items. Animations.
- **Storage**: In-memory item state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Animation within one hundred milliseconds.
- **Constraints**: Simple animation at MVP.
- **Scale/Scope**: All items can have use animations.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/use-anim/
├── define.ts           # Animation definition (new)
├── trigger.ts          # Animation trigger (new)
├── cancel.ts           # Animation cancel (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Item animation must compile. Trigger must work.

## Production caller chain

Entry: `src/game/items/use-anim/define.ts`. Used by items.

## Cross-repo seams

None.
