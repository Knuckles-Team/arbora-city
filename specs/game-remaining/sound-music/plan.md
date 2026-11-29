# GAME-SOUND-MUSIC — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Music system manages all music tracks. The system handles music track playback, music transitions, dynamic music based on context, and music volume mixing.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system.
- **Storage**: In-memory music state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with Web Audio API.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Music transition within one second.
- **Constraints**: Simple music system at MVP. No adaptive music engines.
- **Scale/Scope**: Up to twenty music tracks.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/sound/music/
├── play.ts               # Music play (new)
├── stop.ts               # Music stop (new)
├── transition.ts         # Music transition (new)
├── volume.ts             # Music volume (new)
├── combat.ts             # Combat music (new)
├── ambient.ts            # Ambient music (new)
├── loop.ts               # Music loop (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Music must compile. Transitions must be smooth.

## Production caller chain

Entry: `src/sound/music/play.ts`. Music system used by audio engine.

## Cross-repo seams

None.
