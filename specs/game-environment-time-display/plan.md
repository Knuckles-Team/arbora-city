# GAME-ENVIRONMENT-TIME-DISPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Time display system manages the in-game clock UI. The system handles clock rendering on HUD, 12/24 hour format selection, and clock placement on minimap.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Environment time. HUD system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Environment subsystem.
- **Performance Goals**: Update within one second.
- **Constraints**: Simple display at MVP.
- **Scale/Scope**: One clock per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/environment/time-display/
├── display.ts          # Clock display (new)
├── format.ts           # Clock format (new)
├── position.ts         # Clock position (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Time display must compile. Clock must work.

## Production caller chain

Entry: `src/game/environment/time-display/display.ts`. Used by time.

## Cross-repo seams

None.
