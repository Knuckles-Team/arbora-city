# GAME-ITEMS-SEARCH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Item search system manages item lookup. The system handles name-based search, type-based search, and search result display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Items. UI system.
- **Storage**: In-memory item state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Item subsystem.
- **Performance Goals**: Search within one hundred milliseconds.
- **Constraints**: Simple search at MVP.
- **Scale/Scope**: All items searchable.

## Project Structure

```
src/items/search/
├── name.ts             # Name search (new)
├── type.ts             # Type search (new)
├── results.ts          # Search results (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Item search must compile. Results must be accurate.

## Production caller chain

Entry: `src/items/search/name.ts`. Used by items.

## Cross-repo seams

None.
