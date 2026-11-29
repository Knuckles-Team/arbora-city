# GAME-SPACE-VEHICLE-CAPITAL-SHIP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

capital-ship: 1000-10000 tons, High speed, 100-500 cargo, 100-500 crew — Flagship, fleet command.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory.
- **Testing**: Vitest.
- **Target Platform**: Web browser.
- **Project Type**: Game subsystem.
- **Performance Goals**: One frame.
- **Constraints**: No deps at MVP.
- **Scale/Scope**: Capital Ship Class


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/space/vehicles/capital-ship/
├── define.ts
├── mass.ts
├── speed.ts
├── cargo.ts
├── crew.ts
└── index.ts
```

## Complexity Tracking

Medium.

## Build contract

Compiles.

## Production caller chain

Entry: src/space/vehicles/capital-ship/index.ts.

## Cross-repo seams

None.
