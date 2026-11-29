# GAME-AUDIO-MIXING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Mixing system manages audio mixing. The system handles channel mixing, volume envelopes, ducking, and audio prioritization.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Mix update within one frame.
- **Constraints**: Simple mixing at MVP. No complex EQ.
- **Scale/Scope**: Up to eight audio channels.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/audio/mixing/
├── mix.ts                # Channel mixing (new)
├── envelope.ts           # Volume envelope (new)
├── duck.ts               # Ducking (new)
├── priority.ts           # Prioritization (new)
├── crossfade.ts          # Crossfade (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Mixing must compile. Ducking must be smooth.

## Production caller chain

Entry: `src/game/audio/mixing/mix.ts`. Used by audio system.

## Cross-repo seams

None.
