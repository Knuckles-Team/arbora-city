# GAME-AUDIO-SPATIALIZE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Spatialization system manages 3D audio positioning. The system handles spatial source positioning, distance-based volume attenuation, and Doppler shift for moving sources.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system. Physics engine.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Position update within one frame.
- **Constraints**: Simple spatial at MVP. No Doppler.
- **Scale/Scope**: All positional audio is spatialized.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/audio/spatialize/
├── position.ts           # 3D positioning (new)
├── distance.ts           # Distance attenuation (new)
├── doppler.ts            # Doppler shift (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Spatialization must compile. Positioning must work.

## Production caller chain

Entry: `src/game/audio/spatialize/position.ts`. Used by spatial audio.

## Cross-repo seams

None.
