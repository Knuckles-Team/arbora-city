# GAME-HAZARDS-WATER — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Water hazard system manages water in the world. The system handles water zones, drowning mechanics, water damage, swim exhaustion, and water zones.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Physics engine. Damage system.
- **Storage**: In-memory water state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Hazard subsystem.
- **Performance Goals**: Water update within one frame.
- **Constraints**: Simple drowning at MVP. No realistic swimming.
- **Scale/Scope**: Water zones cover low-lying areas.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hazards/water/
├── define.ts             # Water definition (new)
├── drown.ts              # Drowning (new)
├── damage.ts             # Drowning damage (new)
├── exhaust.ts            # Swimming exhaustion (new)
├── enter.ts              # Water entry (new)
├── render.ts             # Water rendering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Water must compile. Drowning must feel fair.

## Production caller chain

Entry: `src/game/hazards/water/define.ts`. Water hazard used by environment.

## Cross-repo seams

None.
