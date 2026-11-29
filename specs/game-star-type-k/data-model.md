# GAME-STAR-TYPE-K — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-STAR-TYPE-K-R001` record type belongs in `src/game/star/type-k/define-k-type.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-K-R002` record type belongs in `src/game/star/type-k/set-k-temperature.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-K-R003` record type belongs in `src/game/star/type-k/calculate-k-habitable.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-K-R004` record type belongs in `src/game/star/type-k/set-k-radiation.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-K-R005` record type belongs in `src/game/star/type-k/calculate-k-luminosity.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-K-R006` record type belongs in `src/game/star/type-k/set-k-lifespan.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/star/type-k/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
