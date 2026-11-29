# GAME-AUDIO-REVERB — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Reverb system manages acoustic reverb. The system handles reverb type definitions, reverb parameter control, reverb zone placement, and dynamic reverb changes.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system. Spatial audio.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Reverb change within one hundred milliseconds.
- **Constraints**: Simple reverb at MVP. No complex acoustic simulation.
- **Scale/Scope**: Up to five reverb types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/audio/reverb/
├── define.ts             # Reverb definition (new)
├── apply.ts              # Reverb application (new)
├── decay.ts              # Decay adjustment (new)
├── predelay.ts           # Pre-delay (new)
├── zone.ts               # Reverb zone (new)
├── transition.ts         # Reverb transition (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Reverb must compile. Transitions must be smooth.

## Production caller chain

Entry: `src/game/audio/reverb/define.ts`. Used by audio system.

## Cross-repo seams

None.
