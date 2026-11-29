# GAME-SERVERLIST-FILTERS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server list filter system manages server list filtering. The system handles filter options, search functionality, filter presets, and active filter management.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Join server list.
- **Storage**: In-memory filter state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Join subsystem.
- **Performance Goals**: Filter update within one second.
- **Constraints**: Simple filtering at MVP. No complex search algorithms.
- **Scale/Scope**: Up to five active filter options.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/serverlist/filters/
├── playercount.ts        # Player count filter (new)
├── gamemode.ts           # Game mode filter (new)
├── search.ts             # Search (new)
├── preset.ts             # Filter preset (new)
├── apply.ts              # Preset apply (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Filters must compile. Results must be accurate.

## Production caller chain

Entry: `src/game/serverlist/filters/playercount.ts`. Used by server list.

## Cross-repo seams

None.
