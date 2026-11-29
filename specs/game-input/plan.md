# GAME-INPUT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Input system handles all keyboard, mouse, and gamepad input. The system handles input mapping, reconfiguration, and input state tracking.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: None.
- **Storage**: In-memory input state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Input subsystem.
- **Performance Goals**: Input processed within one hundred milliseconds.
- **Constraints**: No gamepad at MVP. Keyboard and mouse only.
- **Scale/Scope**: Up to one keyboard and one mouse active.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/input/
├── mapping.ts            # Key mapping (new)
├── state.ts              # Input state (new)
├── configure.ts          # Input config (new)
├── detect.ts             # Key detection (new)
├── events.ts             # Input events (new)
├── reset.ts              # Input reset (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Input must compile. Key events must be handled in the browser event loop.

## Production caller chain

Entry: `src/game/input/mapping.ts`. Called from FPS controls and UI.

## Cross-repo seams

None.
