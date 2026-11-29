# GAME-HUD-OBJECTIVES — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Objective display system manages mission objective text and progress. The system handles objective text rendering, objective progress bars, objective completion icons, and objective reordering.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: HUD system. Mission system.
- **Storage**: In-memory HUD state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: HUD subsystem.
- **Performance Goals**: Update within one frame.
- **Constraints**: Simple objectives at MVP.
- **Scale/Scope**: Up to five active objectives.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/hud/objectives/
├── text.ts               # Objective text (new)
├── progress.ts           # Progress bar (new)
├── icon.ts               # Objective icon (new)
├── complete.ts           # Completion (new)
├── reorder.ts            # Reordering (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Objectives must compile. Display must be clear.

## Production caller chain

Entry: `src/game/hud/objectives/text.ts`. Used by HUD.

## Cross-repo seams

None.
