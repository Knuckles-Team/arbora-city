# GAME-DATA-MIGRATION — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Data migration handles transitions between data schema versions. The system migrates old save files to new formats and maintains backward compatibility.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Persistence layer.
- **Storage**: In-memory migration state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Migration subsystem.
- **Performance Goals**: Migration completes within five seconds.
- **Constraints**: No automated migration at MVP. Manual migration scripts.
- **Scale/Scope**: Up to ten previous data schema versions.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/migration/
├── detect.ts             # Version detection (new)
├── migrate.ts            # Migration steps (new)
├── rollback.ts           # Rollback (new)
├── validate.ts           # Post-migration validation (new)
├── generate.ts           # Script generation (new)
├── preserve.ts           # Data preservation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Migration must compile. All migrations must be reversible.

## Production caller chain

Entry: `src/migration/detect.ts`. Called from persistence layer on load.

## Cross-repo seams

None.
