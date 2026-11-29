# GAME-STAR-TYPE-A — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-STAR-TYPE-A-R001` record type belongs in `src/game/star/type-a/define-type-star.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-A-R002` record type belongs in `src/game/star/type-a/set-temperature.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-A-R003` record type belongs in `src/game/star/type-a/calculate-habitable-zone.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-A-R004` record type belongs in `src/game/star/type-a/set-radiation.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-A-R005` record type belongs in `src/game/star/type-a/calculate-luminosity.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-A-R006` record type belongs in `src/game/star/type-a/set-lifespan.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/star/type-a/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
