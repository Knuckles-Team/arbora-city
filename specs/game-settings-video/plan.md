# GAME-SETTINGS-VIDEO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Video settings system manages all graphics options. The system handles quality presets, resolution selection, fullscreen mode, and individual graphics toggles.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Rendering engine.
- **Storage**: Player preference storage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Settings subsystem.
- **Performance Goals**: Setting apply within one second.
- **Constraints**: Simple presets at MVP. No custom shader parameters.
- **Scale/Scope**: Up to five quality presets.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/settings/video/
├── quality.ts            # Quality setting (new)
├── resolution.ts         # Resolution setting (new)
├── fullscreen.ts         # Fullscreen toggle (new)
├── distance.ts           # Render distance (new)
├── shadows.ts            # Shadow toggle (new)
├── aa.ts                 # Anti-aliasing (new)
├── save.ts               # Video save (new)
├── load.ts               # Video load (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Settings must compile. Options must apply correctly.

## Production caller chain

Entry: `src/game/settings/video/quality.ts`. Video settings used by settings panel.

## Cross-repo seams

None.
