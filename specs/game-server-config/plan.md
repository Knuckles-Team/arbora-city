# GAME-SERVER-CONFIG — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server config system manages server configuration. The system handles configuration file loading, configuration validation, default configuration, and configuration hot-reloading.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server hosting.
- **Storage**: In-memory config state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Server subsystem.
- **Performance Goals**: Config load within one second.
- **Constraints**: Simple config at MVP. No distributed config.
- **Scale/Scope**: One config per server.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/config/
├── load.ts               # Config loading (new)
├── validate.ts           # Config validation (new)
├── default.ts            # Defaults (new)
├── reload.ts             # Hot-reload (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Config must compile. Validation must be thorough.

## Production caller chain

Entry: `src/game/server/config/load.ts`. Used by server hosting.

## Cross-repo seams

None.
