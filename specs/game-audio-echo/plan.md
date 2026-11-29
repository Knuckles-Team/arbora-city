# GAME-AUDIO-ECHO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Echo system manages echo effects. The system handles delay time, echo repeats, feedback control, and echo type selection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system.
- **Storage**: In-memory audio state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Echo effect within one hundred milliseconds.
- **Constraints**: Simple echo at MVP.
- **Scale/Scope**: Up to three echo types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/audio/echo/
├── define.ts             # Echo definition (new)
├── delay.ts              # Delay time (new)
├── repeats.ts            # Echo repeats (new)
├── feedback.ts           # Feedback control (new)
├── apply.ts              # Echo application (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Echo must compile. Repeats must be clean.

## Production caller chain

Entry: `src/game/audio/echo/define.ts`. Used by audio system.

## Cross-repo seams

None.
