# GAME-AUDIO-REVERB — Data model

Types this spec's rows add or use, by the file that owns them.

- `ReverbType` (interface) in `src/game/audio/reverb/define.ts`.
- `ReverbEffect` (interface) in `src/game/audio/reverb/apply.ts`.
- `ReverbZone` (interface) in `src/game/audio/reverb/zone.ts`.
- Every record is plain data owned by `src/game/audio/reverb/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
