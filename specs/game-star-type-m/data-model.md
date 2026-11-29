# GAME-STAR-TYPE-M — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-STAR-TYPE-M-R001` record type belongs in `src/game/star/type-m/define-m-type.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-M-R002` record type belongs in `src/game/star/type-m/set-m-temperature.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-M-R003` record type belongs in `src/game/star/type-m/calculate-m-habitable.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-M-R004` record type belongs in `src/game/star/type-m/set-m-radiation.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-M-R005` record type belongs in `src/game/star/type-m/calculate-m-luminosity.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-M-R006` record type belongs in `src/game/star/type-m/set-m-lifespan.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/star/type-m/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
