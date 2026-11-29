# GAME-AUTH-RECOVERY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Account recovery allows players to regain access to their account through email verification and security questions. The system sends security alerts for suspicious activity.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Email service.
- **Storage**: In-memory recovery state. Cloud-stored email verification.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Recovery subsystem.
- **Performance Goals**: Recovery email within five minutes.
- **Constraints**: No phone number at MVP. Email-only recovery.
- **Scale/Scope**: Up to three recovery email addresses.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/auth/recovery/
├── reset.ts              # Password reset (new)
├── verify.ts             # Email verification (new)
├── recovery.ts           # Recovery emails (new)
├── alert.ts              # Security alerts (new)
├── history.ts            # Login history (new)
├── revoke.ts             # Full revocation (new)
├── delete.ts             # Account deletion (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Recovery code must compile. Email templates must be validated.

## Production caller chain

Entry: `src/game/auth/recovery/reset.ts`. Called from login and account settings.

## Cross-repo seams

None.
