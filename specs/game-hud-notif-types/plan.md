# GAME-HUD-NOTIFICATION-TYPES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Notification types system manages different notification categories. The system handles info/warning/error classification, type-specific icons, and notification priority ordering.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. UI notifications.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Display within one hundred milliseconds.
- **Constraints**: Simple types at MVP.
- **Scale/Scope**: Up to three notification types.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/notifications-types/
├── classify.ts         # Notification classification (new)
├── icon.ts             # Type-specific icon (new)
├── priority.ts         # Priority ordering (new)
└── index.ts            # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Notification types must compile. Priority must work.

## Production caller chain

Entry: `src/game/hud/notifications-types/classify.ts`. Used by HUD.

## Cross-repo seams

None.
