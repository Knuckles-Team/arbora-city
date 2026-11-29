# GAME-ANTICHEAT-CORE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Anti-cheat system manages client integrity and cheat detection. The system handles input validation, movement validation, timing checks, and server-side verification.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Auth security. Networking.
- **Storage**: In-memory anti-cheat state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Security subsystem.
- **Performance Goals**: Detection within one second.
- **Constraints**: Simple detection at MVP. No machine learning.
- **Scale/Scope**: All players subject to anti-cheat.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/anticheat/core/
├── validate.ts           # Input validation (new)
├── speed.ts              # Speed check (new)
├── hit.ts                # Hit timing (new)
├── log.ts                # Behavior logging (new)
├── warn.ts               # Warning (new)
├── ban.ts                # Ban (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Anti-cheat must compile. Detection must be fair.

## Production caller chain

Entry: `src/game/anticheat/core/validate.ts`. Anti-cheat used by server validation.

## Cross-repo seams

None.
