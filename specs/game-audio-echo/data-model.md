# GAME-AUDIO-ECHO — Data model

Types this spec's rows add or use, by the file that owns them.

- `EchoType` (interface) in `src/game/audio/echo/define.ts`.
- Every record is plain data owned by `src/game/audio/echo/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
