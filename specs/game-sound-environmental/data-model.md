# GAME-SOUND-ENVIRONMENTAL — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-SOUND-ENVIRONMENTAL-R001` record type belongs in `src/game/sound/environmental/define.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-SOUND-ENVIRONMENTAL-R002` record type belongs in `src/game/sound/environmental/loop.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-SOUND-ENVIRONMENTAL-R003` record type belongs in `src/game/sound/environmental/event.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-SOUND-ENVIRONMENTAL-R004` record type belongs in `src/game/sound/environmental/zone.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-SOUND-ENVIRONMENTAL-R005` record type belongs in `src/game/sound/environmental/transition.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-SOUND-ENVIRONMENTAL-R006` record type belongs in `src/game/sound/environmental/stop.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/sound/environmental/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
