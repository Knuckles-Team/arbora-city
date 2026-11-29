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

## Project Structure

```
src/serverlist/filters/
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

Entry: `src/serverlist/filters/playercount.ts`. Used by server list.

## Cross-repo seams

None.
