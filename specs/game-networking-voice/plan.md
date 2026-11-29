# GAME-NETWORKING-VOICE — Implementation plan

Governing spec: [spec.md](spec.md). Rows: [requirements.md](requirements.md).

## Summary

Voice chat enables real-time voice communication between players. The system supports push-to-talk, voice channels, voice spatialization, and voice activity detection.

## Technical Context

- **Language/Version**: TypeScript 5.4+.
- **Primary Dependencies**: WebRTC API.
- **Storage**: In-memory voice stream state.
- **Testing**: Vitest contract tests with mock WebRTC.
- **Target Platform**: Web browser with WebRTC support.
- **Project Type**: Voice communication.
- **Performance Goals**: Voice latency under two hundred milliseconds.
- **Constraints**: No server-side voice relay at MVP. Peer-to-peer only.
- **Scale/Scope**: Up to thirty-two players in a voice channel.

## Constitution Check

- **R-I (the browser shows; arbora decides)**: pass. The game operates within the arbora-city engine. No platform decisions are made in the browser.
- **R-II (no fabricated data in the interface)**: pass. All data comes from game simulation or arbora-city source.
- **R-III (the frontend type-checks, lints and builds)**: pass. All game files must pass `pnpm typecheck`, `pnpm lint`, and `pnpm build`.

## Project Structure

```text
src/game/networking/networking/index.ts
src/game/networking/networking/voice/index.ts
src/game/networking/networking/voice/stream.ts
src/game/networking/networking/voice/ptt.ts
src/game/networking/networking/voice/channel.ts
src/game/networking/networking/voice/mute.ts
src/game/networking/networking/voice/spatial.ts
src/game/networking/networking/voice/vad.ts
src/game/networking/networking/voice/volume.ts
src/game/networking/networking/voice/echo.ts
```

## Phase 0: Research

No unknowns. Every row is decided in `requirements.md`; the code evidence is the files it names under `src/game/networking/networking/voice/`.

## Phase 1: Design

1. **Owner.** The game owns this behaviour, in `src/game/networking/networking/voice/`; no other repository owns a part of it.
2. **Cohesion.** The files of `src/game/networking/networking/voice/` that carry this spec's row IDs change together and sit together; the shared audio, input or engine helpers change for other reasons and stay apart.
3. **Dependency direction.** Every import points toward `src/game/networking/networking/`, `src/game/networking/networking/bandwidth/`, `src/game/networking/networking/bandwidth-opt/`, which change less than this spec's files; no import cycle exists.
4. **Interface depth.** none: the public surface is the folder's `index.ts` exports, and callers use the concrete functions named in each row's Shape sentence.
5. **Special cases.** Rows treat every input uniformly; an invalid input takes the one refusal path of its row, with no per-case branch.
6. **State.** none: the rows hold no lifecycle beyond values the game loop reads each tick; a row that adds a lifecycle names its machine in its own row.
7. **Environment.** none: nothing here varies by deployment; knobs are constants in the owning module with their starting values stated in the row.

## Phase 2: Task approach

Producer rows first, as `Depends:` orders them; each row's task is its implementation plus its bound test.

## Complexity Tracking

None.

## Build contract

Voice chat must compile. WebRTC must be supported by target browsers.

## Production caller chain

Entry: `src/game/networking/networking/voice/index.ts`, which the game loop imports, then the module of each row named in `requirements.md`; first row `GAME-NETWORKING-VOICE-R001` runs in `src/game/networking/networking/index.ts`.

## Cross-repo seams

None.
