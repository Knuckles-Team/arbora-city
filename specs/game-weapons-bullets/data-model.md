# GAME-WEAPONS-BULLETS — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-WEAPONS-BULLETS-R001` record type belongs in `src/game/weapons/define.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WEAPONS-BULLETS-R002` record type belongs in `src/game/weapons/create.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WEAPONS-BULLETS-R003` record type belongs in `src/game/weapons/effect.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WEAPONS-BULLETS-R004` record type belongs in `src/game/weapons/switch.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WEAPONS-BULLETS-R005` record type belongs in `src/game/weapons/tracer.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/weapons/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
