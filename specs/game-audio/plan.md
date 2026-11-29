# GAME-AUDIO — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

The audio module initializes from the assets directory, plays a city ambience track on loop, provides sound effects for hostile actions, and scales engine sounds with vehicle speed. A global mute toggle stops all audio immediately.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: Web Audio API (built into browsers).
- **Storage**: Decoded audio buffers stored in memory.
- **Testing**: Vitest contract tests with mock audio nodes.
- **Target Platform**: Web browser with Web Audio API support.
- **Project Type**: Audio subsystem.
- **Performance Goals**: Audio initialization under one second. Mute response within one frame.
- **Constraints**: No external audio library. Use Web Audio API only.
- **Scale/Scope**: Up to ten sound effects. One ambience track.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```
src/game/audio/
├── init.ts               # Asset loading and buffer pool (new)
├── ambient.ts            # City ambience loop (new)
├── effects.ts            # Gunshot sound effect (new)
├── vehicle-sound.ts      # Engine sound with volume scaling (new)
├── mute.ts               # Global mute toggle (new)
└── types.ts              # Audio type definitions (new)
```

## Phase 1: Design

### Audio context

The engine creates a single Web Audio API context on initialization. All audio nodes share this context. A master gain node controls the global volume. The mute toggle sets this gain node to zero.

### Buffer pool

Audio files are decoded into AudioBuffer objects and stored in a map keyed by filename. The init module reads the asset directory and decodes each file into a buffer. Missing files are logged but do not crash the system.

### Ambience playback

The ambience track uses an AudioBufferSourceNode with its loop property set to true. The node plays on initialization and repeats indefinitely until the mute toggle is enabled.

### 3D sound positioning

Sound effects use a PannerNode positioned at the camera coordinates. The panner uses the HRTF spatialization model. The gunshot sound plays once and is destroyed after completion.

### Vehicle engine sound

The engine sound uses a gain node whose value is multiplied by the vehicle speed. The gain is clamped between zero and one. The sound starts on vehicle entry and stops on vehicle exit.

## Phase 2: Task approach

Tasks are ordered by dependency. The audio initialization (R001) must be created first. The ambient track (R002) and the mute toggle (R005) are independent and may run in parallel. Sound effects (R003) and vehicle sound (R004) depend on the audio context being initialized.

## Complexity Tracking

None.

## Build contract

Each audio module must have a corresponding test file. Audio modules must not import rendering code. The audio context is created once and shared across all modules.

## Production caller chain

The entry point is `src/game/audio/init.ts`. It is called from the engine bootstrap (GAME-PLATFORM-R001). The bootstrap initializes the audio context, loads the buffers, and starts the ambience track. The hostile action handler (GAME-MECHANICS-R002) calls the gunshot effect. The vehicle entry handler (GAME-MECHANICS-R005) calls the engine sound.

## Cross-repo seams

None. This spec is self-contained within the game repository.
