# GAME-VEHICLE-CRASH — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vehicle crash system manages crash events. The system handles crash impact detection, crash damage calculation, and crash sound effects.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle damage. Physics engine. Audio.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Crash update within one frame.
- **Constraints**: Simple crash at MVP. No complex deformation.
- **Scale/Scope**: All vehicles crash.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/crash/
├── detect.ts             # Crash detection (new)
├── damage.ts             # Damage calculation (new)
├── sound.ts              # Crash sound (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Crash must compile. Calculation must be accurate.

## Production caller chain

Entry: `src/vehicle/crash/detect.ts`. Used by damage.

## Cross-repo seams

None.
