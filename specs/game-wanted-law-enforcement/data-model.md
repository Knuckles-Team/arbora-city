# GAME-WANTED-LAW-ENFORCEMENT — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-WANTED-LAW-ENFORCEMENT-R001` record type belongs in `src/game/wanted/law-enforcement/define.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WANTED-LAW-ENFORCEMENT-R002` record type belongs in `src/game/wanted/law-enforcement/dispatch.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WANTED-LAW-ENFORCEMENT-R003` record type belongs in `src/game/wanted/law-enforcement/coordinate.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WANTED-LAW-ENFORCEMENT-R004` record type belongs in `src/game/wanted/law-enforcement/formation.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-WANTED-LAW-ENFORCEMENT-R005` record type belongs in `src/game/wanted/law-enforcement/radio.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/wanted/law-enforcement/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
