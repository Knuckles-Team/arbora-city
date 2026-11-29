# GAME-SERVERLIST-FAVORITES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Favorites system manages favorite servers. The system handles adding favorites, removing favorites, favorites list, and favorites quick-join.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server list sort.
- **Storage**: Player preference storage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Join subsystem.
- **Performance Goals**: Operation within one second.
- **Constraints**: Simple favorites at MVP.
- **Scale/Scope**: Up to twenty favorite servers.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/serverlist/favorites/
├── add.ts                # Adding (new)
├── remove.ts             # Removing (new)
├── display.ts            # Display (new)
├── join.ts               # Joining (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Favorites must compile. Management must work.

## Production caller chain

Entry: `src/game/serverlist/favorites/add.ts`. Used by server list.

## Cross-repo seams

None.
