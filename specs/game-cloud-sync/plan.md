# GAME-CLOUD-SYNC — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Cloud sync system manages cloud save synchronization. The system handles sync triggers, sync conflicts, and sync progress.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Cloud storage. Save/load system.
- **Storage**: Cloud-stored save data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Sync within five seconds.
- **Constraints**: Simple sync at MVP. No complex conflict resolution.
- **Scale/Scope**: All players' saves synced.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/cloud/sync/
├── trigger.ts            # Sync trigger (new)
├── upload.ts             # Upload (new)
├── download.ts           # Download (new)
├── resolve.ts            # Conflict resolve (new)
├── progress.ts           # Sync progress (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Sync must compile. Data must be consistent.

## Production caller chain

Entry: `src/game/cloud/sync/trigger.ts`. Used by cloud storage.

## Cross-repo seams

None.
