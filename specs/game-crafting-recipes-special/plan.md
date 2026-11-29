# GAME-CRAFTING-RECIPES-SPECIAL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Special recipes system manages unique crafting recipes. The system handles recipe definitions, recipe discovery (unlocking), recipe requirements, and recipe effects.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Crafting engine. Progression.
- **Storage**: In-memory crafting data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Crafting subsystem.
- **Performance Goals**: Craft within two seconds.
- **Constraints**: Simple recipes at MVP. No complex recipe trees.
- **Scale/Scope**: Up to thirty special recipes.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/crafting/recipes-special/
├── define.ts             # Recipe definition (new)
├── discover.ts           # Discovery (new)
├── check.ts              # Requirements check (new)
├── craft.ts              # Crafting (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Recipes must compile. Crafting must work.

## Production caller chain

Entry: `src/game/crafting/recipes-special/define.ts`. Used by crafting engine.

## Cross-repo seams

None.
