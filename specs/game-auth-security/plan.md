# GAME-AUTH-SECURITY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Session security protects against brute-force attacks, credential stuffing, and session hijacking. The system monitors for anomalies and applies rate limiting.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None at MVP.
- **Storage**: In-memory rate limit state. Cloud-stored anomaly history.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser and desktop clients.
- **Project Type**: Security subsystem.
- **Performance Goals**: Brute-force detection within one second.
- **Constraints**: No machine learning at MVP. Rule-based detection only.
- **Scale/Scope**: Up to one hundred thousand monitored sessions.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/auth/security/
├── ratelimit.ts          # Rate limiting (new)
├── lock.ts               # Account lock (new)
├── detect.ts             # Attack detection (new)
├── origin.ts             # Origin validation (new)
├── anomaly.ts            # Anomaly alerting (new)
├── rotate.ts             # Secret rotation (new)
├── fixation.ts           # Fixation prevention (new)
├── monitor.ts            # Pattern monitoring (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Security code must compile. Rate limiting must be configurable.

## Production caller chain

Entry: `src/game/auth/security/ratelimit.ts`. Called from auth module on every login attempt.

## Cross-repo seams

None.
