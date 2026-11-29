# GAME-UI-PAUSE-MENU — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Pause menu system manages the pause menu. The system handles pause trigger, menu display, resume, save and quit, and settings from pause.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system.
- **Storage**: In-memory UI state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser with HTML overlay.
- **Project Type**: UI subsystem.
- **Performance Goals**: Menu display within one hundred milliseconds.
- **Constraints**: Simple overlay at MVP.
- **Scale/Scope**: Up to five pause menu options.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/pause/
├── trigger.ts            # Pause trigger (new)
├── resume.ts             # Resume (new)
├── savequit.ts           # Save and quit (new)
├── quitmenu.ts           # Quit to menu (new)
├── settings.ts           # Settings from pause (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

UI must compile. Pause must work.

## Production caller chain

Entry: `src/game/ui/pause/trigger.ts`. Used by UI system.

## Cross-repo seams

None.
