# GAME-SAVE-VERSION-CHECK — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Version check system manages save file versioning. The system handles save file version detection, version mismatch notification, and save file version upgrade.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Save/cloud versioning. Save/load system.
- **Storage**: In-memory save state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Persistence subsystem.
- **Performance Goals**: Check within one second.
- **Constraints**: Simple version at MVP. No complex migration.
- **Scale/Scope**: One version per player save.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/save/version-check/
├── detect.ts             # Version detection (new)
├── mismatch.ts           # Mismatch handling (new)
├── upgrade.ts            # Version upgrade (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Version check must compile. Upgrade must be safe.

## Production caller chain

Entry: `src/game/save/version-check/detect.ts`. Used by cloud versioning.

## Cross-repo seams

None.
