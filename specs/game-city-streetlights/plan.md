# GAME-CITY-STREETLIGHTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Street light system manages street lighting. The system handles street light placement along roads, street light types, street light switching, and street light coverage.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City roads. Lighting system.
- **Storage**: In-memory city data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: City subsystem.
- **Performance Goals**: Light update within one frame.
- **Constraints**: Simple street lights at MVP. No intelligent dimming.
- **Scale/Scope**: Up to one thousand street lights.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/city/streetlights/
├── place.ts              # Street light placement (new)
├── define.ts             # Light type definition (new)
├── toggle.ts             # Light toggle (new)
├── dim.ts                # Light dimming (new)
├── outage.ts             # Outage handling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Street lights must compile. Toggling must work.

## Production caller chain

Entry: `src/game/city/streetlights/place.ts`. Used by city roads.

## Cross-repo seams

None.
