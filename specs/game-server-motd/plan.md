# GAME-SERVER-MOTD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

MOTD system manages the message of the day. The system handles MOTD display to connecting players, MOTD persistence across server restarts, and daily MOTB rotation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server management.
- **Storage**: In-memory server state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Server subsystem.
- **Performance Goals**: Display within one second.
- **Constraints**: Simple MOTD at MVP.
- **Scale/Scope**: One MOTD per server.

## Project Structure

```
src/server/motd/
├── display.ts            # MOTD display (new)
├── persist.ts            # MOTD persistence (new)
├── rotate.ts             # MOTD rotation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

MOTD must compile. Persistence must work.

## Production caller chain

Entry: `src/server/motd/display.ts`. Used by server management.

## Cross-repo seams

None.
