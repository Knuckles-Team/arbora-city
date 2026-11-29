# GAME-VEHICLE-FLIP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Flip system manages vehicle flipping. The system handles flip detection, automatic flip recovery, and flip impact damage.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle damage. Physics engine.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Detection within one second.
- **Constraints**: Simple flip at MVP. No complex recovery.
- **Scale/Scope**: All vehicles can flip.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/flip/
├── detect.ts             # Flip detection (new)
├── recover.ts            # Recovery (new)
├── damage.ts             # Flip damage (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Flip must compile. Recovery must work.

## Production caller chain

Entry: `src/vehicle/flip/detect.ts`. Used by damage.

## Cross-repo seams

None.
