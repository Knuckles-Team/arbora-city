# GAME-CRAFTING-EFFECTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Crafting effects system manages item effects from crafting. The system handles effect definition, effect duration management, effect stacking rules, and effect application.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Crafting engine. Player effects.
- **Storage**: In-memory effect state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Crafting subsystem.
- **Performance Goals**: Effect application within one second.
- **Constraints**: Simple effects at MVP. No complex effect chains.
- **Scale/Scope**: Up to ten active effects per item.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/crafting/effects/
├── define.ts             # Effect definition (new)
├── duration.ts           # Duration setting (new)
├── stack.ts              # Stacking rules (new)
├── apply.ts              # Effect application (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Effects must compile. Stacking must be correct.

## Production caller chain

Entry: `src/game/crafting/effects/define.ts`. Used by crafting engine.

## Cross-repo seams

None.
