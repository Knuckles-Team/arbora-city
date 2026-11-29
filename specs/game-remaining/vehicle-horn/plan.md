# GAME-VEHICLE-HORN — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Horn system manages vehicle horn functionality. The system handles horn sound playback, horn activation input, and horn duration control.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Audio system.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Response within one hundred milliseconds.
- **Constraints**: Simple horn at MVP.
- **Scale/Scope**: All vehicles have horns.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/horn/
├── activate.ts         # Horn activation (new)
├── deactivate.ts       # Horn deactivation (new)
├── duration.ts         # Horn duration (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Horn must compile. Sound must play.

## Production caller chain

Entry: `src/vehicle/horn/activate.ts`. Used by vehicle.

## Cross-repo seams

None.
