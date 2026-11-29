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

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/anticheat/server/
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

Entry: `src/game/anticheat/server/position.ts`. Used by multiplayer servers.

## Cross-repo seams

None.
