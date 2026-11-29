# GAME-STAR-TYPE-F — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-STAR-TYPE-F-R001` record type belongs in `src/game/star/type-f/define-f-type.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-F-R002` record type belongs in `src/game/star/type-f/set-f-temperature.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-F-R003` record type belongs in `src/game/star/type-f/calculate-f-habitable.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-F-R004` record type belongs in `src/game/star/type-f/set-f-radiation.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-F-R005` record type belongs in `src/game/star/type-f/calculate-f-luminosity.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-F-R006` record type belongs in `src/game/star/type-f/set-f-lifespan.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/star/type-f/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
