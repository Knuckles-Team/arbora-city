# GAME-NETWORKING-LATENCY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Latency compensation masks network latency through client prediction and server reconciliation. The system implements client-side prediction, server-side reconciliation, and rollback.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Networking module.
- **Storage**: In-memory prediction state. Server replay buffer.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Latency subsystem.
- **Performance Goals**: Client prediction within ten milliseconds.
- **Constraints**: Server must be authoritative at all times.
- **Scale/Scope**: Up to two hundred milliseconds latency compensated.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/networking/latency/
├── predict.ts            # Local prediction (new)
├── reconcile.ts          # State reconciliation (new)
├── rollback.ts           # State rollback (new)
├── replay.ts             # Action replay (new)
├── interpolate.ts        # Smooth interpolation (new)
├── measure.ts            # Latency measurement (new)
├── adjust.ts             # Window adjustment (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Latency compensation must compile. Rollback must be deterministic.

## Production caller chain

Entry: `src/game/networking/latency/predict.ts`. Called from game simulation.

## Cross-repo seams

None.
