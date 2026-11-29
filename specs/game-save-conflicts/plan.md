# GAME-SAVE-CONFLICTS — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Save conflict system manages save file conflicts. The system handles conflict detection between cloud and local saves, conflict resolution prompts, and conflict logging.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Save/cloud sync. Save/cloud versioning.
- **Storage**: In-memory save state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Detection within one second.
- **Constraints**: Simple conflicts at MVP. No automated resolution.
- **Scale/Scope**: One conflict set per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/save/conflicts/
├── detect.ts             # Conflict detection (new)
├── resolve.ts            # Conflict resolution (new)
├── log.ts                # Conflict logging (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Conflicts must compile. Resolution must be consistent.

## Production caller chain

Entry: `src/game/save/conflicts/detect.ts`. Used by cloud sync.

## Cross-repo seams

None.
