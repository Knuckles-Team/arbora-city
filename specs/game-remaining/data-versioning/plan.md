# GAME-DATA-VERSIONING — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Data versioning tracks changes to game data across versions. The system maintains a changelog and supports data rollback to previous versions.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Data migration.
- **Storage**: In-memory version history.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Versioning subsystem.
- **Performance Goals**: Changelog query within one second.
- **Constraints**: No external version control at MVP. Internal version tracking.
- **Scale/Scope**: Up to fifty previous data versions tracked.


## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/versioning/
├── record.ts             # Version recording (new)
├── changelog.ts          # Changelog (new)
├── rollback.ts           # Data rollback (new)
├── compare.ts            # Version comparison (new)
├── archive.ts            # Version archiving (new)
├── tag.ts                # Version tagging (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Versioning must compile. Changelog must be queryable.

## Production caller chain

Entry: `src/versioning/record.ts`. Called from game engine.

## Cross-repo seams

None.
