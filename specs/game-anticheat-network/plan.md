# GAME-ANTICHEAT-NETWORK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Network anticheat system manages network traffic analysis. The system handles packet validation, packet rate limiting, packet anomaly detection, and network traffic logging.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Anticheat core. Networking.
- **Storage**: In-memory network state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Anticheat subsystem.
- **Performance Goals**: Check within one hundred milliseconds.
- **Constraints**: Simple checks at MVP. No ML-based detection.
- **Scale/Scope**: All network traffic monitored.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/anticheat/network/
├── validate.ts           # Packet validation (new)
├── ratelimit.ts          # Rate limiting (new)
├── anomaly.ts            # Anomaly detection (new)
├── log.ts                # Traffic logging (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Network anticheat must compile. Checks must be fast.

## Production caller chain

Entry: `src/game/anticheat/network/validate.ts`. Used by anticheat.

## Cross-repo seams

None.
