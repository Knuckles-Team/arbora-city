# GAME-AUTH-SOCIAL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

OAuth integration allows players to sign in using social identity providers. The system supports standard OAuth 2.0 flows, token exchange, and identity mapping.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: OAuth 2.0 provider SDKs.
- **Storage**: OAuth tokens in memory. Player identity mapping in cloud.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with OAuth redirect support.
- **Project Type**: Social authentication.
- **Performance Goals**: OAuth redirect within two seconds.
- **Constraints**: No OAuth provider keys at MVP. Mock providers for testing.
- **Scale/Scope**: Up to ten OAuth providers supported.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/auth/social/
├── oauth.ts              # OAuth flow (new)
├── callback.ts           # Callback handling (new)
├── mapping.ts            # Identity mapping (new)
├── link.ts               # Account linking (new)
├── disconnect.ts         # Disconnection (new)
├── list.ts               # Connection list (new)
├── validate.ts           # Response validation (new)
├── error.ts              # Error handling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

OAuth code must compile. Provider integration must follow OAuth 2.0 spec.

## Production caller chain

Entry: `src/game/auth/social/oauth.ts`. Called from login screen.

## Cross-repo seams

None.
