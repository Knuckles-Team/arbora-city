# GAME-CLOUD-VERSIONING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Cloud versioning system manages save versions. The system handles save versioning, save rollback, save migration between versions, and save history.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Cloud storage. Save/load system.
- **Storage**: Cloud-stored save data.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web server.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Rollback within five seconds.
- **Constraints**: Simple versioning at MVP.
- **Scale/Scope**: All saves versioned.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/cloud/versioning/
├── version.ts            # Versioning (new)
├── rollback.ts           # Rollback (new)
├── migrate.ts            # Migration (new)
├── list.ts               # Version listing (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Versioning must compile. Rollback must work.

## Production caller chain

Entry: `src/game/cloud/versioning/version.ts`. Used by cloud storage.

## Cross-repo seams

None.
