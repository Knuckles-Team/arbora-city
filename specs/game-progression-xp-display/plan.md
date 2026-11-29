# GAME-PROGRESSION-XP-DISPLAY — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

XP display system manages player XP visualization. The system handles XP bar rendering, XP gain notifications, XP level-up effects, and XP percentage display.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Progression. HUD system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Progression subsystem.
- **Performance Goals**: Display update within one frame.
- **Constraints**: Simple display at MVP. No animated XP gains.
- **Scale/Scope**: One XP bar per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/progression/xp-display/
├── bar.ts                # XP bar rendering (new)
├── gain.ts               # XP gain notification (new)
├── levelup.ts            # Level-up effect (new)
├── percentage.ts         # XP percentage (new)
├── total.ts              # XP total (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

XP display must compile. Effects must be smooth.

## Production caller chain

Entry: `src/game/progression/xp-display/bar.ts`. Used by progression.

## Cross-repo seams

None.
