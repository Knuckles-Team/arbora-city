# GAME-AUTH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Player authentication via credentials, tokens, and session management. The system handles login, registration, token refresh, and session validation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Operating system authentication services.
- **Storage**: In-memory tokens. Cloud-stored sessions.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser and desktop clients.
- **Project Type**: Authentication subsystem.
- **Performance Goals**: Operations complete within one second.
- **Constraints**: No external identity provider at MVP.
- **Scale/Scope**: Up to one million players.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/auth/
├── auth.ts               # Token generation (new)
├── register.ts           # Account creation (new)
├── refresh.ts            # Token refresh (new)
├── revoke.ts             # Token revocation (new)
├── validate.ts           # Token validation (new)
├── error.ts              # Error handling (new)
├── policy.ts             # Password policy (new)
├── change.ts             # Password change (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Authentication code must compile. Token generation must produce secure tokens.

## Production caller chain

Entry: `src/game/auth/auth.ts`. Called from login screen UI and multiplayer session join.

## Cross-repo seams

None.
