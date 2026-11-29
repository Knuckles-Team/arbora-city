# GAME-WEAPONS-MELEE-TYPES — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-WEAPONS-MELEE-TYPES-R001` record type belongs in `src/game/weapons/knife.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WEAPONS-MELEE-TYPES-R002` record type belongs in `src/game/weapons/bat.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WEAPONS-MELEE-TYPES-R003` record type belongs in `src/game/weapons/pipe.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WEAPONS-MELEE-TYPES-R004` record type belongs in `src/game/weapons/fist.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/weapons/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
