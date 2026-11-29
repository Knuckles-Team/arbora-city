# GAME-UI-SETTINGS-AUDIO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Audio settings system manages audio configuration. The system handles master volume, music volume, sound effects volume, and audio balance between channels.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: UI system. Audio system.
- **Storage**: In-memory settings state.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: UI subsystem.
- **Performance Goals**: Setting change within one second.
- **Constraints**: Simple settings at MVP.
- **Scale/Scope**: One settings profile per player.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/ui/settings/audio/
├── master.ts             # Master volume (new)
├── music.ts              # Music volume (new)
├── sfx.ts                # SFX volume (new)
├── test.ts               # Audio test (new)
├── save.ts               # Saving (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Audio settings must compile. Changes must apply.

## Production caller chain

Entry: `src/game/ui/settings/audio/master.ts`. Used by audio settings.

## Cross-repo seams

None.
