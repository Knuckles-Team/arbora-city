# GAME-JOIN-AUTH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Join authentication secures the server join system. The system handles player authentication on join, anti-abuse protection, rate limiting on join attempts, and connection encryption.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Authentication module. Networking module.
- **Storage**: In-memory join state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Security subsystem.
- **Performance Goals**: Join auth within two seconds.
- **Constraints**: No external authentication at MVP. Simple token-based auth.
- **Scale/Scope**: Unlimited join attempts (rate-limited).

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/join/auth/
├── auth.ts               # Join auth (new)
├── ratelimit.ts          # Join rate limiting (new)
├── token.ts              # Token validation (new)
├── ban.ts                # Join ban (new)
├── encrypt.ts            # Join encryption (new)
├── verify.ts             # Server verification (new)
├── log.ts                # Join logging (new)
├── spoof.ts              # Spoof detection (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Join auth must compile. Encryption must use TLS.

## Production caller chain

Entry: `src/game/join/auth/auth.ts`. Authentication on every join.

## Cross-repo seams

None.
