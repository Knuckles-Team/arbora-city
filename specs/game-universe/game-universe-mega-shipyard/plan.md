# GAME-UNIVERSE-MEGA-SHIPYARD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Shipyard constructs and repairs ships.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Shipyard


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/universe/megastructures/universe-mega-shipyard/
├── core.ts
├── validate.ts
└── index.ts
```

## Complexity Tracking

High.

## Build contract

Compiles.

## Production caller chain

Entry: src/universe/megastructures/universe-mega-shipyard/index.ts.

## Cross-repo seams

None.
