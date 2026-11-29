# GAME-PERSISTENCE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Local data persistence stores and loads game data using IndexedDB and localStorage. The system handles save and load operations, data versioning, and backup management.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Browser IndexedDB API.
- **Storage**: Browser IndexedDB and localStorage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Save operations within one second.
- **Constraints**: No cloud sync at MVP. Local-only persistence.
- **Scale/Scope**: Up to one gigabyte of local storage.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/persistence/
├── save.ts               # Save operation (new)
├── load.ts               # Load operation (new)
├── version.ts            # Data versioning (new)
├── backup.ts             # Backup (new)
├── restore.ts            # Restore (new)
├── delete.ts             # Deletion (new)
├── list.ts               # Listing (new)
├── validate.ts           # Validation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Persistence must compile. IndexedDB operations must handle browser compatibility.

## Production caller chain

Entry: `src/game/persistence/save.ts`. Called from game engine and UI.

## Cross-repo seams

None.
