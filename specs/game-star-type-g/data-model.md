# GAME-STAR-TYPE-G — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-STAR-TYPE-G-R001` record type belongs in `src/game/star/type-g/define-g-type.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-G-R002` record type belongs in `src/game/star/type-g/set-g-temperature.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-G-R003` record type belongs in `src/game/star/type-g/calculate-g-habitable.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-G-R004` record type belongs in `src/game/star/type-g/set-g-radiation.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-G-R005` record type belongs in `src/game/star/type-g/calculate-g-luminosity.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-STAR-TYPE-G-R006` record type belongs in `src/game/star/type-g/set-g-lifespan.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/star/type-g/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
