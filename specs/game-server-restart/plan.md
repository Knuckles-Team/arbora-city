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

## Project Structure

```
src/server/restart/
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

Entry: `src/server/restart/execute.ts`. Used by server management.

## Cross-repo seams

None.
