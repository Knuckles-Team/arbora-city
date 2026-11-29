# GAME-CITY-CONSTRUCTION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Construction system manages construction zones. The system handles construction zone placement, construction vehicle placement, road closures, and construction progress.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City roads. Vehicle system.
- **Storage**: In-memory city data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: City subsystem.
- **Performance Goals**: Construction update within one second.
- **Constraints**: Simple construction at MVP. No complex scheduling.
- **Scale/Scope**: Up to ten active construction zones.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/city/construction/
├── place.ts              # Zone placement (new)
├── vehicles.ts           # Vehicle placement (new)
├── close.ts              # Road closure (new)
├── progress.ts           # Progression (new)
├── complete.ts           # Completion (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Construction must compile. Roads must close correctly.

## Production caller chain

Entry: `src/game/city/construction/place.ts`. Used by city roads.

## Cross-repo seams

None.
