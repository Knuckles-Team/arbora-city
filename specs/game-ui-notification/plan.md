# GAME-UI-NOTIFICATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Notification system manages on-screen notifications. The system handles notification type definitions, notification display, notification queueing, and notification dismissal.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system.
- **Storage**: In-memory UI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: UI subsystem.
- **Performance Goals**: Display within one hundred milliseconds.
- **Constraints**: Simple notifications at MVP.
- **Scale/Scope**: Up to ten active notifications.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/notification/
├── create.ts             # Notification creation (new)
├── display.ts            # Notification display (new)
├── queue.ts              # Queue management (new)
├── dismiss.ts            # Manual dismissal (new)
├── expire.ts             # Auto-expiration (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Notifications must compile. Display must be clear.

## Production caller chain

Entry: `src/game/ui/notification/create.ts`. Used by UI.

## Cross-repo seams

None.
