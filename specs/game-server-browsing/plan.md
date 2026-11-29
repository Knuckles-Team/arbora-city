# GAME-SERVER-BROWSING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server browsing lets players discover and connect to game servers. Features include browsing, filtering, searching, and rating servers.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server hosting (GAME-SERVER-HOSTING). Networking (GAME-NETWORKING).
- **Storage**: Browser IndexedDB and localStorage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Server browser.
- **Performance Goals**: Operations complete within one hundred milliseconds.
- **Constraints**: Server list refreshes every thirty seconds.
- **Scale/Scope**: Up to five thousand servers in list.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/browsing/
├── browser.ts              # Server listing (new)
├── filter.ts               # Filtering (new)
├── search.ts               # Search (new)
├── sort.ts                 # Sorting (new)
├── connect.ts              # Connect action (new)
├── rating.ts               # Ratings (new)
├── favorites.ts            # Favorites (new)
├── tags.ts                 # Tagging (new)
└── index.ts                # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Server browser must compile. Browsing and filtering must work.

## Production caller chain

Entry: `src/game/server/browsing/browser.ts`. Called from the main menu.

## Cross-repo seams

None.
