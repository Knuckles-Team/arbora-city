# GAME-SAVE-AUTOBACKUP — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Auto backup system manages automatic save backups. The system handles backup creation on save, backup frequency scheduling, and backup retention policy.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Save/load system. Cloud storage.
- **Storage**: In-memory save state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Backup within one second.
- **Constraints**: Simple backup at MVP. No versioned backups.
- **Scale/Scope**: Up to five backups per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/save/autobackup/
├── create.ts             # Backup creation (new)
├── schedule.ts           # Backup scheduling (new)
├── retain.ts             # Retention policy (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Auto backup must compile. Scheduling must work.

## Production caller chain

Entry: `src/game/save/autobackup/create.ts`. Used by save/load.

## Cross-repo seams

None.
