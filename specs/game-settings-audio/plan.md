# GAME-SETTINGS-AUDIO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Audio settings system manages all audio options. The system handles master volume, music volume, SFX volume, voice volume, and audio presets.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Audio system.
- **Storage**: Player preference storage.
- **Testing**: Vitest contract tests.
- **Target Platform**: Web browser.
- **Project Type**: Settings subsystem.
- **Performance Goals**: Setting apply within one hundred milliseconds.
- **Constraints**: Simple volume sliders at MVP. No audio effects parameters.
- **Scale/Scope**: Four audio channels with independent volume.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/settings/audio/
├── master.ts             # Master volume (new)
├── music.ts              # Music volume (new)
├── sfx.ts                # SFX volume (new)
├── voice.ts              # Voice volume (new)
├── mute.ts               # Audio mute (new)
├── save.ts               # Audio save (new)
├── load.ts               # Audio load (new)
├── preset.ts             # Audio preset (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Settings must compile. Volume changes must be immediate.

## Production caller chain

Entry: `src/game/settings/audio/master.ts`. Audio settings used by settings panel.

## Cross-repo seams

None.
