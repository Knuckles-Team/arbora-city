# GAME-AUDIO-OCCLUSION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Occlusion system manages how sound is blocked or muffled. The system handles occlusion detection, sound attenuation through walls, and audio occlusion quality.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio spatial. Physics engine.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Occlusion update within one frame.
- **Constraints**: Simple occlusion at MVP. No raycasting.
- **Scale/Scope**: All sound sources use occlusion.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/audio/occlusion/
├── detect.ts             # Occlusion detection (new)
├── attenuate.ts          # Volume attenuation (new)
├── muffle.ts             # High frequency muffling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Occlusion must compile. Attenuation must be smooth.

## Production caller chain

Entry: `src/game/audio/occlusion/detect.ts`. Used by spatial audio.

## Cross-repo seams

None.
