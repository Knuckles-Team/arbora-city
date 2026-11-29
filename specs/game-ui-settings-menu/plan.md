# GAME-UI-SETTINGS-MENU — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Settings menu system manages the settings UI. The system handles settings navigation, settings save, settings restore to defaults, and settings preview.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system. Settings subsystem.
- **Storage**: In-memory UI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with HTML overlay.
- **Project Type**: UI subsystem.
- **Performance Goals**: Button response within one hundred milliseconds.
- **Constraints**: Simple HTML menu at MVP.
- **Scale/Scope**: Up to twenty settings options.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/settings/
├── show.ts               # Showing (new)
├── navigate.ts           # Navigation (new)
├── save.ts               # Saving (new)
├── restore.ts            # Restore defaults (new)
├── preview.ts            # Preview (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

UI must compile. Settings must save correctly.

## Production caller chain

Entry: `src/game/ui/settings/show.ts`. Used by UI system.

## Cross-repo seams

None.
