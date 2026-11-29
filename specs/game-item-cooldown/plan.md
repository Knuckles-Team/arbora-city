# GAME-ITEMS-COOLDOWN — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Cooldown system manages item use cooldowns. The system handles cooldown period definition, cooldown timer display, and cooldown interruption on damage.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Items. HUD system.
- **Storage**: In-memory item state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple cooldown at MVP.
- **Scale/Scope**: All items can have cooldowns.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/items/cooldown/
├── set.ts              # Cooldown setting (new)
├── display.ts          # Cooldown display (new)
├── interrupt.ts        # Cooldown interrupt (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Cooldown must compile. Timer must work.

## Production caller chain

Entry: `src/game/items/cooldown/set.ts`. Used by items.

## Cross-repo seams

None.
