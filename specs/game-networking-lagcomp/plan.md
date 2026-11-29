# GAME-NETWORKING-LAG-COMP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Lag compensation system handles network latency. The system handles server-side state rewind, hit detection correction, and aim correction.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking latency. Multiplayer sessions.
- **Storage**: In-memory network state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Networking subsystem.
- **Performance Goals**: Compensation within one hundred milliseconds.
- **Constraints**: Simple rewind at MVP. No complex prediction.
- **Scale/Scope**: All networked players compensated.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/lagcomp/
├── rewind.ts             # State rewind (new)
├── hit.ts                # Hit correction (new)
├── aim.ts                # Aim correction (new)
├── history.ts            # History storage (new)
├── clear.ts              # History clear (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Lag comp must compile. Rewind must be accurate.

## Production caller chain

Entry: `src/game/networking/lagcomp/rewind.ts`. Used by multiplayer sessions.

## Cross-repo seams

None.
