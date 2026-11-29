# GAME-CLOUD-STORAGE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Cloud storage synchronizes game data to and from cloud servers. The system handles save sync, conflict resolution, and offline-first operation.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Cloud storage API.
- **Storage**: Cloud storage backend.
- **Testing**: Vitest contract tests with mock API.
- **Target Platform**: Web browser.
- **Project Type**: Cloud subsystem.
- **Performance Goals**: Sync operations within three seconds.
- **Constraints**: No cloud provider at MVP. Mock API for testing.
- **Scale/Scope**: Up to one gigabyte per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/cloud/
├── upload.ts             # Upload (new)
├── download.ts           # Download (new)
├── sync.ts               # Bidirectional sync (new)
├── conflict.ts           # Conflict resolution (new)
├── queue.ts              # Queue management (new)
├── status.ts             # Status tracking (new)
├── version.ts            # Version tracking (new)
├── delete.ts             # Cloud deletion (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Cloud storage must compile. API calls must handle network errors.

## Production caller chain

Entry: `src/game/cloud/sync.ts`. Called from persistence layer.

## Cross-repo seams

None.
