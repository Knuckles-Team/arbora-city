# GAME-HUD-NOTIFICATIONS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Notification system manages in-game notifications. The system handles notification types, notification positioning, notification animations, and notification dismissal.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with HTML overlay.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Notification display within one hundred milliseconds.
- **Constraints**: Simple overlay at MVP. No custom animations.
- **Scale/Scope**: Up to five concurrent notifications.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/notifications/
├── show.ts               # Notification display (new)
├── dismiss.ts            # Dismissal (new)
├── autodismiss.ts        # Auto-dismiss (new)
├── queue.ts              # Notification queue (new)
├── priority.ts           # Priority (new)
├── custom.ts             # Custom text (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Notifications must compile. Display must be clear.

## Production caller chain

Entry: `src/game/hud/notifications/show.ts`. Notifications used by HUD system.

## Cross-repo seams

None.
