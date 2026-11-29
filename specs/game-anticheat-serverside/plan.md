# GAME-ANTICHEAT-SERVER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Server-side anti-cheat manages server authority. The system handles server-side movement validation, server-side damage calculation, client verification, and server-client sync.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Anti-cheat core. Server infrastructure.
- **Storage**: In-memory server state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Security subsystem.
- **Performance Goals**: Validation within one hundred milliseconds.
- **Constraints**: Simple server validation at MVP. No encrypted channels.
- **Scale/Scope**: All server players subject to validation.

## Project Structure

```
src/anticheat/server/
├── position.ts           # Position validation (new)
├── damage.ts             # Damage validation (new)
├── verify.ts             # Verification (new)
├── kick.ts               # Kick (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Anti-cheat must compile. Validation must be fast.

## Production caller chain

Entry: `src/anticheat/server/position.ts`. Used by multiplayer servers.

## Cross-repo seams

None.
