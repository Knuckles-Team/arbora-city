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

## Project Structure

```
src/crafting/recipes/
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

Entry: `src/crafting/recipes/define.ts`. Recipe definitions used by crafting engine.

## Cross-repo seams

None.
