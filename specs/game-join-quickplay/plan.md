# GAME-JOIN-QUICKPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Quick play lets players jump into a game instantly. The system selects the best available server based on region, ping, and player count. No server browsing needed.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Server list. Networking module.
- **Storage**: In-memory quick play state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Join subsystem.
- **Performance Goals**: Quick play connect within five seconds.
- **Constraints**: Best server selection is heuristic-based.
- **Scale/Scope**: Unlimited quick play requests.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/join/quickplay/
├── start.ts              # Quick play start (new)
├── select.ts             # Best server selection (new)
├── connect.ts            # Quick play connect (new)
├── fallback.ts           # Server creation (new)
├── info.ts               # Server info (new)
├── cancel.ts             # Quick play cancel (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Quick play must compile. Server selection must be efficient.

## Production caller chain

Entry: `src/game/join/quickplay/start.ts`. Player clicks quick play.

## Cross-repo seams

None.
