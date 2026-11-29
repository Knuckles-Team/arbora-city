# GAME-BUILDING-UTILITY — Data model

Types this spec's rows add or use, by the file that owns them.

- The `GAME-BUILDING-UTILITY-R001` record type belongs in `src/game/building/utility/define-utility-types.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-UTILITY-R002` record type belongs in `src/game/building/utility/auto-connect-utilities.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-UTILITY-R003` record type belongs in `src/game/building/utility/track-utility-flow.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-UTILITY-R004` record type belongs in `src/game/building/utility/enforce-utility-requirements.ts` (planned); its fields are the inputs and outputs named in the row.
- The `GAME-BUILDING-UTILITY-R005` record type belongs in `src/game/building/utility/display-utility-status.ts` (planned); its fields are the inputs and outputs named in the row.
- Every record is plain data owned by `src/game/building/utility/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
