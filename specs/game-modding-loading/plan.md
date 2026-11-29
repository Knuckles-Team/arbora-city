# GAME-MODDING-LOADING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Mod loading system manages mod file loading. The system handles mod file discovery, mod dependency resolution, load order enforcement, and mod load status.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Modding API.
- **Storage**: In-memory mod state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Modding subsystem.
- **Performance Goals**: Load within two seconds.
- **Constraints**: Simple loading at MVP. No hot-reload.
- **Scale/Scope**: Up to twenty mods loaded.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modding/loading/
├── discover.ts           # Mod discovery (new)
├── resolve.ts            # Dependency resolution (new)
├── order.ts              # Load ordering (new)
├── status.ts             # Load status (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Mod loading must compile. Dependencies must resolve.

## Production caller chain

Entry: `src/game/modding/loading/discover.ts`. Used by modding.

## Cross-repo seams

None.
