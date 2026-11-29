# GAME-NETWORKING-BW-OPT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Bandwidth optimization system optimizes network messages. The system handles delta compression, message batching, bandwidth throttling, and priority messaging.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking bandwidth. Multiplayer sessions.
- **Storage**: In-memory network state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Networking subsystem.
- **Performance Goals**: Compression within one millisecond.
- **Constraints**: Simple delta compression at MVP. No complex encoding.
- **Scale/Scope**: All messages optimized.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/bandwidth-opt/
├── compress.ts           # Compression (new)
├── delta.ts              # Delta (new)
├── batch.ts              # Batching (new)
├── throttle.ts           # Throttling (new)
├── priority.ts           # Priority (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Optimization must compile. Speed must be high.

## Production caller chain

Entry: `src/game/networking/bandwidth-opt/compress.ts`. Used by networking.

## Cross-repo seams

None.
