# GAME-MODES-KING-OF-HILL — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

King of the hill mode implements KOTH gameplay. The system handles hill spawn, capture progress, hold timer, scoring, and multiple hills.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Multiplayer sessions. Combat.
- **Storage**: In-memory mode state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Game mode.
- **Performance Goals**: Mode operations within one hundred milliseconds.
- **Constraints**: Simple capture at MVP. No complex hill layouts.
- **Scale/Scope**: Up to three simultaneous hills.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/modes/king-of-hill/
├── start.ts              # KOTH start (new)
├── hill.ts               # Hill definition (new)
├── capture.ts            # Hill capture (new)
├── hold.ts               # Hill hold (new)
├── score.ts              # Hill scoring (new)
├── switch.ts             # Hill switching (new)
├── end.ts                # Match end (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

KOTH must compile. Capture must work.

## Production caller chain

Entry: `src/game/modes/king-of-hill/start.ts`. KOTH mode used by multiplayer.

## Cross-repo seams

None.
