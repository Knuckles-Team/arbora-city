# GAME-WEAPONS-SMGS — Data model

Types this spec's rows add or use, by the file that owns them.

- `SwitchResult` (interface) in `src/game/weapons/weapons/smgs/switch.ts`.
- `FireResult` (interface) in `src/game/weapons/weapons/smgs/fire.ts`.
- `ReloadResult` (interface) in `src/game/weapons/weapons/smgs/reload.ts`.
- Every record is plain data owned by `src/game/weapons/weapons/smgs/`; no other module mutates it.
- A record is created by the row that defines it and read by the rows that depend on it.
