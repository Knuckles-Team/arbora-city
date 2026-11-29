# GAME-INPUT-GAMEPAD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Gamepad support extends input handling to game controllers. The system handles gamepad connection, button mapping, analog input, and vibration feedback.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Input system.
- **Storage**: In-memory gamepad state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with Gamepad API.
- **Project Type**: Gamepad subsystem.
- **Performance Goals**: Gamepad input processed within one hundred milliseconds.
- **Constraints**: No vibration at MVP. Simple button and axis input only.
- **Scale/Scope**: Up to four gamepads connected.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/input/gamepad/
├── detect.ts             # Gamepad detection (new)
├── mapping.ts            # Gamepad mapping (new)
├── analog.ts             # Analog reading (new)
├── triggers.ts           # Trigger reading (new)
├── vibrate.ts            # Vibration (new)
├── configure.ts          # Gamepad config (new)
├── events.ts             # Connection events (new)
├── disable.ts            # Input disabling (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Gamepad must compile. Gamepad API must be used correctly.

## Production caller chain

Entry: `src/game/input/gamepad/detect.ts`. Called from input system.

## Cross-repo seams

None.
