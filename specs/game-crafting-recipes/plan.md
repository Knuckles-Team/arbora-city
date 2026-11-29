# GAME-CRAFTING-RECIPES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Recipe system defines all crafting recipes. The system handles recipe definitions, ingredient lists, output items, and recipe discovery.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Player inventory. Items.
- **Storage**: Recipe definitions stored locally.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Crafting subsystem.
- **Performance Goals**: Recipe lookup within one hundred milliseconds.
- **Constraints**: Simple recipes at MVP. No multi-step crafting chains.
- **Scale/Scope**: Up to one hundred crafting recipes.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/crafting/recipes/
├── define.ts             # Recipe definition (new)
├── check.ts              # Ingredient check (new)
├── query.ts              # Recipe query (new)
├── unlock.ts             # Recipe unlock (new)
├── search.ts             # Recipe search (new)
├── list.ts               # Recipe listing (new)
├── filter.ts             # Output filtering (new)
├── ingredients.ts        # Ingredient list (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Recipes must compile. Lookup must be efficient.

## Production caller chain

Entry: `src/game/crafting/recipes/define.ts`. Recipe definitions used by crafting engine.

## Cross-repo seams

None.
