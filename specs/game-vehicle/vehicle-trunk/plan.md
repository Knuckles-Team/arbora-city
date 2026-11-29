# GAME-VEHICLE-TRUNK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Trunk system manages vehicle trunk functionality. The system handles trunk open/close, trunk item storage, and trunk item access.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Vehicle system. Player inventory.
- **Storage**: In-memory vehicle state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Vehicle subsystem.
- **Performance Goals**: Operation within one second.
- **Constraints**: Simple trunk at MVP.
- **Scale/Scope**: All vehicles with trunks.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/vehicle/trunk/
├── open.ts             # Trunk opening (new)
├── close.ts            # Trunk closing (new)
├── store.ts            # Item storage (new)
├── access.ts           # Item access (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Trunk must compile. Storage must work.

## Production caller chain

Entry: `src/vehicle/trunk/open.ts`. Used by vehicle.

## Cross-repo seams

None.
