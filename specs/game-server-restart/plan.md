# GAME-SERVER-RESTART — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Restart system manages server restarts. The system handles restart command execution, restart countdown display, and automatic state save before restart.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server management. Save/load system.
- **Storage**: In-memory server state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Server subsystem.
- **Performance Goals**: Restart within five seconds.
- **Constraints**: Simple restart at MVP. No graceful migration.
- **Scale/Scope**: One server instance.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/server/restart/
├── execute.ts            # Restart execution (new)
├── countdown.ts          # Restart countdown (new)
├── save.ts               # State save (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Restart must compile. State save must work.

## Production caller chain

Entry: `src/game/server/restart/execute.ts`. Used by server management.

## Cross-repo seams

None.
