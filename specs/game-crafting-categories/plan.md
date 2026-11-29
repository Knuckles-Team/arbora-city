# GAME-CRAFTING-CATEGORIES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Crafting categories system organizes recipes. The system handles category definitions, category assignment, category filtering, and category display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Crafting engine.
- **Storage**: In-memory crafting data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Crafting subsystem.
- **Performance Goals**: Filter within one second.
- **Constraints**: Simple categories at MVP.
- **Scale/Scope**: Up to ten recipe categories.

## Project Structure

```
src/crafting/categories/
├── define.ts             # Category definition (new)
├── assign.ts             # Assignment (new)
├── filter.ts             # Filtering (new)
├── display.ts            # Category list (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Categories must compile. Filtering must work.

## Production caller chain

Entry: `src/crafting/categories/define.ts`. Used by crafting engine.

## Cross-repo seams

None.
