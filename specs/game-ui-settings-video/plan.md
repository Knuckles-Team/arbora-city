# GAME-UI-SETTINGS-VIDEO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Video settings system manages video configuration. The system handles resolution selection, graphics quality presets, fullscreen toggle, and field of view adjustment.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system. Rendering engine.
- **Storage**: In-memory settings state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: UI subsystem.
- **Performance Goals**: Setting change within one second.
- **Constraints**: Simple settings at MVP. No advanced graphics options.
- **Scale/Scope**: One settings profile per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/settings/video/
├── resolution.ts         # Resolution (new)
├── quality.ts            # Quality preset (new)
├── fullscreen.ts         # Fullscreen toggle (new)
├── fov.ts                # Field of view (new)
├── save.ts               # Saving (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Video settings must compile. Changes must apply.

## Production caller chain

Entry: `src/game/ui/settings/video/resolution.ts`. Used by video settings.

## Cross-repo seams

None.
