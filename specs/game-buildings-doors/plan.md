# GAME-BUILDINGS-DOORS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Door system manages all building doors. The system handles door opening, closing, locking, jamming, and destruction.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: City buildings. Physics engine.
- **Storage**: In-memory door state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: City engine.
- **Performance Goals**: Door open within two hundred milliseconds.
- **Constraints**: Simple door model at MVP. No complex physics.
- **Scale/Scope**: Up to ten thousand doors in buildings.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/buildings/doors/
├── open.ts               # Door opening (new)
├── close.ts              # Door closing (new)
├── lock.ts               # Door locking (new)
├── unlock.ts             # Door unlocking (new)
├── jam.ts                # Door jamming (new)
├── destroy.ts            # Door destruction (new)
├── autoclose.ts          # Auto-close (new)
├── sound.ts              # Door sound (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Doors must compile. Door state must be consistent.

## Production caller chain

Entry: `src/game/buildings/doors/open.ts`. Called from building interiors.

## Cross-repo seams

None.
