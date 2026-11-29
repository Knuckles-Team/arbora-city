# GAME-SETTINGS-INPUT — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Input settings system manages all input options. The system handles key binding configuration, mouse sensitivity, dead zones, and input presets.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Input system.
- **Storage**: Player preference storage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Settings subsystem.
- **Performance Goals**: Setting apply within one second.
- **Constraints**: Simple key binding system at MVP. No input profiles.
- **Scale/Scope**: Up to twenty configurable key bindings.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/settings/input/
├── configure.ts          # Key binding (new)
├── sensitivity.ts        # Mouse sensitivity (new)
├── deadzone.ts           # Dead zone (new)
├── reset.ts              # Input reset (new)
├── save.ts               # Input save (new)
├── load.ts               # Input load (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Settings must compile. Key binds must update immediately.

## Production caller chain

Entry: `src/game/settings/input/configure.ts`. Input settings used by settings panel.

## Cross-repo seams

None.
