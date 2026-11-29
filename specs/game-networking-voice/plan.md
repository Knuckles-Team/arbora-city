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

```
src/game/networking/voice/
├── stream.ts             # WebRTC stream (new)
├── channel.ts            # Voice channels (new)
├── ptt.ts                # Push-to-talk (new)
├── mute.ts               # Mute control (new)
├── spatial.ts            # Spatial audio (new)
├── vad.ts                # Voice detection (new)
├── volume.ts             # Volume control (new)
├── echo.ts               # Echo cancellation (new)
└── index.ts              # Public API (new)
```

## Complexity Tracking

None.

## Build contract

Voice chat must compile. WebRTC must be supported by target browsers.

## Production caller chain

Entry: `src/game/networking/voice/stream.ts`. Called from multiplayer session.

## Cross-repo seams

None.
