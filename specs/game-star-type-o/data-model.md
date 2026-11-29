# GAME-STAR-TYPE-O — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-STAR-TYPE-O-R001` record type belongs in `src/game/star/type-o/define-o-type.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-O-R002` record type belongs in `src/game/star/type-o/set-o-temperature.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-O-R003` record type belongs in `src/game/star/type-o/calculate-o-habitable.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-O-R004` record type belongs in `src/game/star/type-o/set-o-radiation.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-O-R005` record type belongs in `src/game/star/type-o/calculate-o-luminosity.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-O-R006` record type belongs in `src/game/star/type-o/set-o-lifespan.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/star/type-o/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
