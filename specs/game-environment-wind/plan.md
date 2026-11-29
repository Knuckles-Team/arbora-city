# GAME-ENVIRONMENT-WIND — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Wind system manages environmental wind. The system handles wind strength simulation, wind visual effects (tree movement, dust), and wind audio effects (howling).

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment seasons. Physics engine. Audio system.
- **Storage**: In-memory environment state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Wind update within one frame.
- **Constraints**: Simple wind at MVP. No complex turbulence.
- **Scale/Scope**: Up to three wind zones.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/wind/
├── strength.ts           # Wind strength (new)
├── visuals.ts            # Visual effects (new)
├── audio.ts              # Wind audio (new)
├── physics.ts            # Wind physics (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Wind must compile. Effects must be smooth.

## Production caller chain

Entry: `src/game/environment/wind/strength.ts`. Used by environment.

## Cross-repo seams

None.
