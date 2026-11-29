# GAME-STAR-TYPE-B — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-STAR-TYPE-B-R001` record type belongs in `src/game/star/type-b/define-b-type.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-B-R002` record type belongs in `src/game/star/type-b/set-b-temperature.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-B-R003` record type belongs in `src/game/star/type-b/calculate-b-habitable.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-B-R004` record type belongs in `src/game/star/type-b/set-b-radiation.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-B-R005` record type belongs in `src/game/star/type-b/calculate-b-luminosity.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-B-R006` record type belongs in `src/game/star/type-b/set-b-lifespan.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/star/type-b/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
