# GAME-ITEMS-FLASHLIGHT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Flashlight system manages the flashlight item. The system handles flashlight toggle, flashlight beam rendering, and flashlight battery drain.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. Lighting system.
- **Storage**: In-memory flashlight state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Toggle within one hundred milliseconds.
- **Constraints**: Simple beam at MVP. No complex light shafts.
- **Scale/Scope**: One flashlight per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/flashlight/
├── toggle.ts             # Flashlight toggle (new)
├── light.ts              # Flashlight light (new)
├── drain.ts              # Battery drain (new)
├── recharge.ts           # Battery recharge (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Flashlight must compile. Light must be effective.

## Production caller chain

Entry: `src/game/items/flashlight/toggle.ts`. Used by player inventory.

## Cross-repo seams

None.
