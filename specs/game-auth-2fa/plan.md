# GAME-AUTH-2FA — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Two-factor authentication adds a second verification layer. The system supports time-based codes, recovery codes, and device trust management.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Email service for recovery.
- **Storage**: In-memory 2FA state. Cloud-stored device trust.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser and desktop clients.
- **Project Type**: Security subsystem.
- **Performance Goals**: 2FA verification within two seconds.
- **Constraints**: No SMS at MVP. Email and authenticator app only.
- **Scale/Scope**: Up to five trusted devices per account.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/auth/2fa/
├── enable.ts             # 2FA setup (new)
├── verify.ts             # Code verification (new)
├── recovery.ts           # Recovery codes (new)
├── devices.ts            # Device management (new)
├── disable.ts            # 2FA disable (new)
├── force.ts              # Force re-auth (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

2FA code must compile. Time-based codes must follow RFC 6238.

## Production caller chain

Entry: `src/game/auth/2fa/enable.ts`. Called from account settings.

## Cross-repo seams

None.
