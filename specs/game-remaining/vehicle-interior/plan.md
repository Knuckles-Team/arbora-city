# GAME-VEHICLE-INTERIOR — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Vehicle interior system manages the view inside vehicles. The system handles interior rendering, interior camera placement, interior interactive controls, and interior lighting.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Camera system.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Camera switch within one hundred milliseconds.
- **Constraints**: Simple interior at MVP. No detailed dashboards.
- **Scale/Scope**: All vehicles have interiors.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/interior/
├── render.ts             # Interior rendering (new)
├── camera.ts             # Interior camera (new)
├── controls.ts           # Interior controls (new)
├── light.ts              # Interior lighting (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Interior must compile. Camera must switch smoothly.

## Production caller chain

Entry: `src/vehicle/interior/render.ts`. Used by vehicle system.

## Cross-repo seams

None.
