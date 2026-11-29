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

```text
src/game/audio/init.ts
src/game/audio/types.ts
src/game/audio/ambient.ts
src/game/audio/effects.ts
src/game/audio/vehicle-sound.ts
src/game/audio/mute.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/audio/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/audio/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/audio/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward the modules of its own folder, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Each audio module must have a corresponding test file. Audio modules must not import rendering code. The audio context is created once and shared across all modules.

## Production caller chain

Entry: `src/game/audio/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-AUDIO-R001` runs in `src/game/audio/init.ts`.

## Cross-repo seams

None. This spec is self-contained within the game repository.
