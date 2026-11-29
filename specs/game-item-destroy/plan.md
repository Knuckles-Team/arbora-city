# GAME-ITEMS-DESTROY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Item destruction system manages destroying items. The system handles item destruction logic, destruction confirmation prompt, and destruction visual effects.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Items. HUD system.
- **Storage**: In-memory item state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Destroy within one second.
- **Constraints**: Simple destruction at MVP.
- **Scale/Scope**: All items can be destroyed.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/destroy/
├── destroy.ts          # Item destruction (new)
├── confirm.ts          # Destroy confirmation (new)
├── effect.ts           # Destruction effect (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Item destroy must compile. Effects must work.

## Production caller chain

Entry: `src/game/items/destroy/destroy.ts`. Used by items.

## Cross-repo seams

None.
