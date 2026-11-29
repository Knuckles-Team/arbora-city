# GAME-SAVE-LOAD — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Save/load system manages game saving and loading. The system handles save slots, versioning, save game creation, load game verification, and save encryption.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Persistence. Cloud storage.
- **Storage**: Local file storage + cloud.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Save within two seconds.
- **Constraints**: Simple version at MVP. No incremental saves.
- **Scale/Scope**: Up to ten save slots per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/save/
├── create.ts             # Slot creation (new)
├── save.ts               # Game save (new)
├── load.ts               # Game load (new)
├── delete.ts             # Save deletion (new)
├── list.ts               # Save listing (new)
├── verify.ts             # Save verification (new)
├── version.ts            # Save versioning (new)
├── encrypt.ts            # Save encryption (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Save must compile. Data must be consistent.

## Production caller chain

Entry: `src/game/save/create.ts`. Save system used by persistence layer.

## Cross-repo seams

None.
