# GAME-SOUND-IMPACTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Impact sound system manages impact audio. The system handles surface-specific sounds, impact volume based on force, and impact audio type selection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Spatial audio. Physics collisions.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Sound play within one hundred milliseconds.
- **Constraints**: Simple surface mapping at MVP. No complex materials.
- **Scale/Scope**: Up to five surface types.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/sound/impacts/
├── surface.ts            # Surface sound (new)
├── material.ts           # Material selection (new)
├── volume.ts             # Volume scaling (new)
├── bullet.ts             # Bullet impact (new)
├── vehicle.ts            # Vehicle impact (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Audio must compile. Selection must be correct.

## Production caller chain

Entry: `src/sound/impacts/surface.ts`. Used by spatial audio.

## Cross-repo seams

None.
