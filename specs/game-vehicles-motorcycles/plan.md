# GAME-VEHICLES-MOTO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Motorcycle system manages all motorcycle-type vehicles. The system handles motorcycle types, lean physics, wheelies, and stunt potential.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: MCP vehicle. Physics engine.
- **Storage**: In-memory vehicle data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Motorcycle response within one hundred milliseconds.
- **Constraints**: Simple lean physics at MVP.
- **Scale/Scope**: Up to eight motorcycle types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/vehicles/motorcycles/
├── define.ts             # Moto definition (new)
├── enter.ts              # Moto entry (new)
├── lean.ts               # Motorcycle lean (new)
├── wheelie.ts            # Motorcycle wheelie (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Motorcycles must compile. Lean physics must be stable.

## Production caller chain

Entry: `src/game/vehicles/motorcycles/define.ts`. Used by vehicle system.

## Cross-repo seams

None.
