# GAME-AUDIO-MUTE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Mute system manages audio mute state. The system handles mute toggle, mute state persistence across sessions, and visual mute indicator display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system. UI system.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Toggle within one hundred milliseconds.
- **Constraints**: Simple mute at MVP.
- **Scale/Scope**: One mute state per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/audio/mute/
├── toggle.ts             # Mute toggle (new)
├── persist.ts            # Mute persistence (new)
├── indicator.ts          # Mute indicator (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Audio mute must compile. Indicator must show.

## Production caller chain

Entry: `src/game/audio/mute/toggle.ts`. Used by audio.

## Cross-repo seams

None.
